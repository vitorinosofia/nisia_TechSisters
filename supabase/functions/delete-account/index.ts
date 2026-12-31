import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido.' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Configuração administrativa do Supabase ausente.' }, 500);
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse({ error: 'Autenticação necessária.' }, 401);

    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData.user) {
      return jsonResponse({ error: 'Sessão inválida ou expirada.' }, 401);
    }

    const userId = authData.user.id;
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const { data: resumeRows } = await admin
      .from('resumes')
      .select('file_path')
      .eq('user_id', userId);

    const storagePaths = (resumeRows ?? [])
      .map((row) => String(row.file_path ?? '').trim())
      .filter((path) => path !== '' && !path.endsWith('.txt'));

    if (storagePaths.length > 0) {
      await admin.storage.from('resumes').remove(storagePaths);
    }

    const { data: companyRows } = await admin
      .from('companies')
      .select('id')
      .eq('owner_id', userId);

    for (const company of companyRows ?? []) {
      await admin.from('company_messages').delete().eq('company_id', company.id);
      await admin.from('company_job_applications').delete().in('job_id',
        (await admin.from('company_jobs').select('id').eq('company_id', company.id)).data?.map((row) => row.id) ?? []);
      await admin.from('company_jobs').delete().eq('company_id', company.id);
    }

    await admin.from('companies').delete().eq('owner_id', userId);
    await admin.from('company_saved_talents').delete().eq('company_owner_id', userId);
    await admin.from('company_job_applications').delete().eq('user_id', userId);
    await admin.from('analyses').delete().eq('user_id', userId);
    await admin.from('resumes').delete().eq('user_id', userId);
    await admin.from('track_progress').delete().eq('user_id', userId);
    await admin.from('profiles').delete().eq('id', userId);

    const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
    if (deleteError) {
      return jsonResponse({ error: deleteError.message }, 500);
    }

    return jsonResponse({ deleted: true });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Não foi possível excluir a conta.' },
      500,
    );
  }
});
