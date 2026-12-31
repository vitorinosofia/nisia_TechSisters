const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function cleanJson(raw: string): string {
  return raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const resumeText = String(payload.resume_text ?? '').trim();
    const jobDescription = String(payload.job_description ?? '').trim();
    const jobTitle = String(payload.job_title ?? '').trim() || 'Vaga alvo';
    const matchedSkills = Array.isArray(payload.matched_skills) ? payload.matched_skills : [];
    const missingSkills = Array.isArray(payload.missing_skills) ? payload.missing_skills : [];

    if (!resumeText || !jobDescription) {
      return jsonResponse({ error: 'Currículo e descrição da vaga são obrigatórios.' }, 400);
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return jsonResponse({ error: 'GEMINI_API_KEY não configurada nos Secrets.' }, 500);
    }

    const prompt = `Você é o assistente de adaptação de currículo da nísia.
Adapte o currículo abaixo para a vaga sem inventar experiências, empresas, cursos ou habilidades inexistentes.
Reorganize apenas o que já existe para destacar aderência e gere perguntas curtas (missing_prompts)
sobre as lacunas para a candidata responder se tiver prática real nisso.

Responda SOMENTE com JSON válido neste formato:
{
  "adapted_resume_draft": "texto do currículo adaptado",
  "highlights_prioritized": ["destaque 1", "destaque 2"],
  "missing_prompts": [
    {
      "gap": "nome da lacuna",
      "question": "pergunta curta confirmando se ela já praticou isso",
      "placeholder": "Ex.: Descreva brevemente onde aplicou..."
    }
  ]
}

Vaga: ${jobTitle}
Descrição:
${jobDescription}

Pontos compatíveis: ${JSON.stringify(matchedSkills)}
Lacunas identificadas: ${JSON.stringify(missingSkills)}

Currículo original:
${resumeText}`;

    let lastError = 'Falha no Gemini.';
    for (const model of GEMINI_MODELS) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.15,
              maxOutputTokens: 1800,
              thinkingConfig: model.startsWith('gemini-3')
                ? { thinkingLevel: 'low' }
                : { thinkingBudget: 0 },
            },
          }),
        },
      );

      const geminiJson = await geminiRes.json().catch(() => null);
      if (geminiRes.ok) {
        const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        try {
          const parsed = JSON.parse(cleanJson(rawText));
          return jsonResponse({
            adapted_resume_draft: String(parsed.adapted_resume_draft || resumeText),
            highlights_prioritized: Array.isArray(parsed.highlights_prioritized)
              ? parsed.highlights_prioritized
              : [],
            missing_prompts: Array.isArray(parsed.missing_prompts) ? parsed.missing_prompts : [],
          });
        } catch {
          lastError = 'Resposta JSON inválida do Gemini.';
        }
      } else {
        lastError =
          (geminiJson?.error as { message?: string } | undefined)?.message ||
          `Erro HTTP ${geminiRes.status} no Gemini.`;
        if (![429, 503].includes(geminiRes.status)) break;
      }
    }
    return jsonResponse({ error: lastError }, 502);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro interno ao adaptar currículo.';
    return jsonResponse({ error: msg }, 500);
  }
});