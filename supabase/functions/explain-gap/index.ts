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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const payload = await req.json();
    const skill = String(payload.skill ?? '').trim();
    const reason = String(payload.reason ?? '').trim();
    const title = String(payload.job_title ?? '').trim();
    if (!skill) return jsonResponse({ error: 'Informe a habilidade para explicar.' }, 400);

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) return jsonResponse({ error: 'GEMINI_API_KEY não configurada nos Secrets.' }, 500);

    const prompt = `Explique em português do Brasil, de forma breve e prática, como desenvolver: ${skill}.
Motivo da lacuna: ${reason || 'Não há evidência suficiente no currículo'}.
Vaga: ${title || 'Não informada'}.
Até 4 frases e um exercício concreto.
Responda JSON: {"explanation":"texto"}`;

    for (const model of MODELS) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }]}],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json',
              maxOutputTokens: 600,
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
          const parsed = JSON.parse(raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim());
          if (typeof parsed.explanation === 'string' && parsed.explanation.trim()) {
            return jsonResponse({ explanation: parsed.explanation.trim() });
          }
        } catch {
          // tenta o modelo reserva
        }
      } else if (![429, 503].includes(res.status)) {
        const err = data?.error as { message?: string } | undefined;
        return jsonResponse({ error: err?.message || `Erro HTTP ${res.status} no Gemini.` }, 502);
      }
    }
    return jsonResponse({ error: 'Não foi possível explicar esta lacuna agora.' }, 502);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Erro interno ao explicar a lacuna.' },
      500,
    );
  }
});
