import { supabase } from './supabase';

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  '/api';

function edgeErrorMessage(error: unknown, data: unknown, functionName: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message) return message;
  }
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const message = (data as { error?: unknown }).error;
    if (typeof message === 'string' && message) return message;
  }
  return `Falha ao chamar ${functionName}.`;
}

async function invokeEdge<T>(functionName: string, body: unknown): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body: body as Record<string, unknown>,
    });
    if (!error) return data as T;

    const message = edgeErrorMessage(error, data, functionName);
    const status = (error as { context?: { status?: number }; status?: number }).context?.status
      ?? (error as { status?: number }).status;
    if (attempt === 0 && (status === 429 || status === 503)) {
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      continue;
    }
    throw new Error(message);
  }
  throw new Error(`Falha ao chamar ${functionName}.`);
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(errText || `Erro HTTP ${res.status} em ${path}`);
  }

  return res.json() as Promise<T>;
}

export const pythonApi = {
  health: () => fetch(`${API_BASE_URL}/health`).then((r) => r.json()),

  async extractPdf(file: File) {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${API_BASE_URL}/extract-pdf`, {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || 'Falha ao extrair PDF.');
    }
    return res.json();
  },

  analyzeResume: (payload: {
    resume_text: string;
    job_description: string;
    job_title?: string | null;
    job_url?: string | null;
  }) => invokeEdge('analyze-resume', payload),

  explainGap: (payload: {
    skill: string;
    reason: string;
    job_title?: string;
  }) => invokeEdge<{ explanation: string }>('explain-gap', payload),

  adaptResume: (payload: {
    resume_text: string;
    job_description: string;
    job_title?: string | null;
    matched_skills?: Array<{ skill: string; evidence: string }>;
    missing_skills?: Array<{ skill: string; reason: string; priority?: 'alta' | 'média' | 'baixa' }>;
  }) => invokeEdge('adapt-resume', payload),

  mergeResume: (payload: {
    adapted_resume_draft: string;
    answers: Array<{ gap: string; answer: string }>;
    job_title?: string | null;
  }) => postJson('/adapt-resume/merge', payload),

  exportResume: (payload: {
    final_resume_text: string;
    job_title?: string | null;
    incorporated_gaps?: string[];
    remaining_notes?: string[];
  }) => postJson('/adapt-resume/export', payload),

  async exportResumePdf(payload: {
    final_resume_text: string;
    job_title?: string | null;
    incorporated_gaps?: string[];
    remaining_notes?: string[];
  }): Promise<{ blob: Blob; filename: string }> {
    const res = await fetch(`${API_BASE_URL}/adapt-resume/export-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || 'Falha ao gerar o PDF do currículo.');
    }

    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/i);
    const filename = match?.[1] || 'curriculo-adaptado-nisia.pdf';
    const blob = await res.blob();
    return { blob, filename };
  },

  async exportBuiltResumePdf(payload: {
    final_resume_text: string;
    job_title?: string | null;
  }): Promise<{ blob: Blob; filename: string }> {
    const res = await fetch(`${API_BASE_URL}/export-resume-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || 'Falha ao gerar o PDF do currículo.');
    }

    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/i);
    const filename = match?.[1] || 'curriculo-nisia.pdf';
    return { blob: await res.blob(), filename };
  },
};