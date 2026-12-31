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
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) return jsonResponse({ error: 'GEMINI_API_KEY não configurada nos Secrets.' }, 500);

    const texts: Record<string, string> = {};
    for (const key of ['targetRole', 'summary', 'skills', 'languages'] as const) {
      const value = String(payload[key] ?? '').trim();
      if (value) texts[key] = value;
    }
    for (const [index, item] of (Array.isArray(payload.experiences) ? payload.experiences : []).entries()) {
      if (String(item.role ?? '').trim()) texts[`role_${index}`] = String(item.role).trim();
      if (String(item.highlights ?? '').trim()) texts[`highlights_${index}`] = String(item.highlights).trim();
    }
    for (const [index, item] of (Array.isArray(payload.education) ? payload.education : []).entries()) {
      if (String(item.course ?? '').trim()) texts[`course_${index}`] = String(item.course).trim();
    }
    if (!Object.keys(texts).length) return jsonResponse(payload);

    const prompt = `Reescreva em português formal e profissional. Corrija ortografia e gramática.
Não invente informações. Em highlights, use uma ação por linha sem marcadores.
Responda somente um JSON com exatamente estas chaves:
${JSON.stringify(texts)}`;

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
              temperature: 0.1,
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
          const revised = JSON.parse(cleanJson(raw));
          const result = { ...payload };
          for (const key of ['targetRole', 'summary', 'skills', 'languages'] as const) {
            if (typeof revised[key] === 'string' && revised[key].trim()) result[key] = revised[key].trim();
          }
          for (const [index, item] of (Array.isArray(result.experiences) ? result.experiences : []).entries()) {
            const role = revised[`role_${index}`];
            const highlights = revised[`highlights_${index}`];
            if (typeof role === 'string' && role.trim()) item.role = role.trim();
            if (typeof highlights === 'string' && highlights.trim()) item.highlights = highlights.trim();
          }
          for (const [index, item] of (Array.isArray(result.education) ? result.education : []).entries()) {
            const course = revised[`course_${index}`];
            if (typeof course === 'string' && course.trim()) item.course = course.trim();
          }
          return jsonResponse(result);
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
      { error: err instanceof Error ? err.message : 'Erro interno ao formalizar currículo.' },
      500,
    );
  }
});
