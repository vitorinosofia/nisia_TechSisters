import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function prepareRecovery() {
      const hashOrSearch = `${window.location.hash}${window.location.search}`;
      const isRecovery =
        hashOrSearch.includes('type=recovery') ||
        hashOrSearch.includes('code=');

      if (!isRecovery) return;

      const code = new URLSearchParams(window.location.search).get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (error) {
          setErrorMsg(error.message);
          return;
        }
      }

      const { data } = await supabase.auth.getSession();
      if (active && data.session) setReady(true);
    }

    void prepareRecovery();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session))) {
        const hashOrSearch = `${window.location.hash}${window.location.search}`;
        if (!hashOrSearch.includes('type=recovery') && !hashOrSearch.includes('code=')) return;
        setReady(true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg('Use pelo menos 8 caracteres.');
      return;
    }
    if (password !== confirm) {
      setErrorMsg('As senhas não conferem.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      await supabase.auth.signOut();
      navigate('/entrar', {
        replace: true,
        state: { infoMsg: 'Senha atualizada. Entre com a nova senha.' },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível redefinir a senha.');
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#FAF6F0]">
        <div className="max-w-md w-full bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-6 space-y-3">
          <h1 className="text-2xl font-extrabold text-[#6B0F62]">Link inválido ou expirado</h1>
          <p className="text-sm text-[#57454F]">
            Solicite uma nova redefinição de senha na tela de entrada.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#FAF6F0]">
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full bg-[#FFFDFA] border border-[#1F1F1F] rounded-[20px] p-6 space-y-4"
      >
        <h1 className="text-2xl font-extrabold text-[#6B0F62]">Criar nova senha</h1>

        {errorMsg && (
          <div role="alert" className="rounded-[12px] bg-[#FCE9EB] text-[#8E213C] px-3.5 py-2.5 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <label className="block space-y-1">
          <span className="text-xs font-extrabold">Nova senha</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="nisia-input text-sm"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-extrabold">Confirmar nova senha</span>
          <input
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="nisia-input text-sm"
          />
        </label>

        <button type="submit" disabled={loading} className="nisia-btn-primary w-full disabled:opacity-50">
          {loading ? 'Salvando...' : 'Salvar nova senha'}
        </button>
      </form>
    </main>
  );
}