const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function cleanJson(raw: string): string {
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  return start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const payload = await req.json();
    const resumeText = String(payload.resume_text ?? '').trim().slice(0, 10000);
    const messages = Array.isArray(payload.messages) ? payload.messages.slice(-6) : [];
    const jobs = Array.isArray(payload.jobs) ? payload.jobs.slice(0, 20) : [];
    if (resumeText.length < 50 || !messages.length) {
      return jsonResponse({ error: 'Currículo e uma mensagem são obrigatórios.' }, 400);
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) return jsonResponse({ error: 'GEMINI_API_KEY não configurada nos Secrets.' }, 500);

    const history = messages.map((message) =>
      `${String(message.role ?? '')}: ${String(message.content ?? '').slice(0, 4000)}`,
    ).join('\n');
    const jobData = jobs.map((job) => ({
      id: String(job.id ?? ''),
      title: String(job.title ?? ''),
      company: job.company ?? null,
      location: job.location ?? null,
      description: String(job.description ?? '').slice(0, 400),
    }));
    const prompt = `Você é a consultora de carreira da nísia. Responda em português do Brasil.
Use somente o currículo e a conversa. Nunca invente experiências.
Responda JSON: {"reply":"texto","areas":["área"],"job_ids":["id"]}.

Currículo:
${resumeText}

Vagas disponíveis:
${JSON.stringify(jobData)}

Conversa:
${history}`;

    let lastError = 'Falha no Gemini.';
    for (const model of MODELS) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.3,
              responseMimeType: 'application/json',
              maxOutputTokens: 1800,
              thinkingConfig: model.startsWith('gemini-3')
                ? { thinkingLevel: 'low' }
                : { thinkingBudget: 0 },
            },
          }),
        },
      );
      const data = await res.json().catch(() => null);
      if (res.ok) {
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        try {
          const parsed = JSON.parse(cleanJson(raw));
          const validIds = new Set(jobData.map((job) => job.id));
          return jsonResponse({
            reply: String(parsed.reply ?? ''),
            areas: Array.isArray(parsed.areas) ? parsed.areas.slice(0, 3) : [],
            job_ids: Array.isArray(parsed.job_ids)
              ? parsed.job_ids.map(String).filter((id: string) => validIds.has(id)).slice(0, 4)
              : [],
          });
        } catch {
          lastError = 'Resposta JSON inválida do Gemini.';
        }
      } else {
        const err = data?.error as { message?: string } | undefined;
        lastError = err?.message || `Erro HTTP ${res.status} no Gemini.`;
        if (![429, 503].includes(res.status)) break;
      }
    }
    return jsonResponse({ error: lastError }, 502);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Erro interno no consultor.' },
      500,
    );
  }
});
