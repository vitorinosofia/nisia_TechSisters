import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  Check,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { COMPANY_FOCUS_PLUM, CompanyShell } from '../../components/CompanyShell';
import { supabase } from '../../lib/supabase';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';

interface CompanyFormState {
  id?: string;
  name: string;
  sector: string;
  tagline: string;
  about: string;
  size: string;
  location: string;
  website: string;
  culture_highlights: string[];
  hiring_areas: string[];
}

const DEFAULT_COMPANY: CompanyFormState = {
  name: 'Lumina Tech',
  sector: 'Tecnologia e Produto Digital',
  tagline: 'Conta empresarial nísia',
  about:
    'A Lumina Tech desenvolve plataformas web e de dados para pequenas e médias empresas. Priorizamos processos seletivos transparentes, critérios objetivos por competência, remuneração clara e acompanhamento de onboarding para pessoas em início ou transição de carreira.',
  size: '51–200 pessoas',
  location: 'São Paulo · Híbrido e Remoto',
  website: 'https://luminatech.exemplo.com',
  culture_highlights: [
    'Transparência salarial nas vagas',
    'Feedback estruturado em todas as etapas',
    'Mentoria e onboarding acompanhado',
  ],
  hiring_areas: [
    'Engenharia de Software',
    'Dados e Analytics',
    'Produto e Design',
  ],
};

export function CompanyProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState<CompanyFormState>(DEFAULT_COMPANY);
  const [initialForm, setInitialForm] = useState<CompanyFormState>(DEFAULT_COMPANY);
  const [newCulture, setNewCulture] = useState('');
  const [newArea, setNewArea] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return;

      const { data } = await supabase
        .from('companies')
        .select('*')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!data) return;

      const loaded: CompanyFormState = {
        id: data.id,
        name: data.name || DEFAULT_COMPANY.name,
        sector: data.sector || DEFAULT_COMPANY.sector,
        tagline: data.tagline || DEFAULT_COMPANY.tagline,
        about: data.about || DEFAULT_COMPANY.about,
        size: data.size || DEFAULT_COMPANY.size,
        location: data.location || DEFAULT_COMPANY.location,
        website: data.website || DEFAULT_COMPANY.website,
        culture_highlights: Array.isArray(data.culture_highlights)
          ? data.culture_highlights
          : DEFAULT_COMPANY.culture_highlights,
        hiring_areas: Array.isArray(data.hiring_areas)
          ? data.hiring_areas
          : DEFAULT_COMPANY.hiring_areas,
      };

      setForm(loaded);
      setInitialForm(loaded);
    })();
  }, []);

  function addCultureItem() {
    const clean = newCulture.trim();
    if (!clean) return;
    if (form.culture_highlights.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      setNewCulture('');
      return;
    }
    setForm((prev) => ({
      ...prev,
      culture_highlights: [...prev.culture_highlights, clean],
    }));
    setNewCulture('');
  }

  function removeCultureItem(itemToRemove: string) {
    setForm((prev) => ({
      ...prev,
      culture_highlights: prev.culture_highlights.filter((item) => item !== itemToRemove),
    }));
  }

  function addHiringArea() {
    const clean = newArea.trim();
    if (!clean) return;
    if (form.hiring_areas.some((item) => item.toLowerCase() === clean.toLowerCase())) {
      setNewArea('');
      return;
    }
    setForm((prev) => ({
      ...prev,
      hiring_areas: [...prev.hiring_areas, clean],
    }));
    setNewArea('');
  }

  function removeHiringArea(itemToRemove: string) {
    setForm((prev) => ({
      ...prev,
      hiring_areas: prev.hiring_areas.filter((item) => item !== itemToRemove),
    }));
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    setErrorMsg(null);

    try {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) throw new Error('Faça login na conta empresarial para salvar.');

      const payload = {
        owner_id: user.id,
        name: form.name.trim() || 'Minha Empresa',
        sector: form.sector.trim(),
        tagline: form.tagline.trim(),
        about: form.about.trim(),
        size: form.size.trim(),
        location: form.location.trim(),
        website: form.website.trim(),
        culture_highlights: form.culture_highlights,
        hiring_areas: form.hiring_areas,
        updated_at: new Date().toISOString(),
      };

      const { data: saved, error } = await supabase
        .from('companies')
        .upsert(payload, { onConflict: 'owner_id' })
        .select('*')
        .single();

      if (error) throw error;

      const nextState: CompanyFormState = { ...form, id: saved.id };
      setForm(nextState);
      setInitialForm(nextState);
      setFeedback('Perfil da empresa atualizado com sucesso.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível salvar os dados.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeletingAccount(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.functions.invoke<{ deleted?: boolean }>('delete-account');
      if (error) throw new Error(error.message);
      if (!data?.deleted) throw new Error('Não foi possível confirmar a exclusão da conta.');

      await supabase.auth.signOut();
      navigate('/empresas/entrar', {
        replace: true,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível excluir a conta.');
      setDeleteDialogOpen(false);
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <CompanyShell title="Perfil da empresa" active="profile" companyName={form.name}>
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 rounded-[14px] border border-[#354707]/30 bg-[#EFF5D7] px-4 py-3 flex items-center gap-2 text-sm font-bold text-[#354707]"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 rounded-[14px] border border-[#8E213C]/30 bg-[#FCE9EB] px-4 py-3 text-sm font-bold text-[#8E213C]"
        >
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Card principal da empresa */}
        <section className="overflow-hidden rounded-[22px] border border-[#1F1F1F] bg-[#FFFDFA]">
          <div className="bg-[#6B0F62] px-5 sm:px-7 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F1F]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-[14px] bg-[#F78AD0] border border-[#1F1F1F] flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6 text-[#1F1F1F]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#F78AD0]">
                  Conta empresarial verificada
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#FFFDFA] leading-tight">
                  {form.name || 'Minha Empresa'}
                </h2>
              </div>
            </div>

            <Link
              to="/empresas/vagas/nova"
              className={`bg-[#FFFDFA] text-[#251823] border border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-[#FAF6F0] transition-colors ${COMPANY_FOCUS_PLUM}`}
            >
              <span>Publicar vaga</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
                <span>Nome da empresa</span>
                <input
                  className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>

              <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
                <span>Segmento</span>
                <input
                  className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  value={form.sector}
                  onChange={(e) => setForm({ ...form, sector: e.target.value })}
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
              <span>Frase de apresentação</span>
              <input
                className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </label>

            <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
              <span>Sobre a empresa (missão, cultura e como contratam)</span>
              <textarea
                rows={4}
                className={`nisia-input resize-y ${COMPANY_FOCUS_PLUM}`}
                value={form.about}
                onChange={(e) => setForm({ ...form, about: e.target.value })}
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
                <span>Porte</span>
                <input
                  className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                />
              </label>

              <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
                <span>Localização / modelo</span>
                <input
                  className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </label>

              <label className="block space-y-1.5 text-xs font-extrabold text-[#251823]">
                <span>Site institucional</span>
                <input
                  type="url"
                  className={`nisia-input ${COMPANY_FOCUS_PLUM}`}
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </label>
            </div>
          </div>
        </section>

        {/* Os dois blocos inferiores editáveis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card verde: Compromissos e cultura */}
          <section className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] flex flex-col">
            <div className="bg-[#9CC322] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1F1F1F]" aria-hidden="true" />
              <h3 className="text-sm font-extrabold text-[#1F1F1F]">
                Compromissos e cultura
              </h3>
            </div>

            <div className="p-5 space-y-4 flex-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCulture}
                  onChange={(e) => setNewCulture(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCultureItem();
                    }
                  }}
                  placeholder="Ex.: Licença parental estendida, mentoria..."
                  className={`nisia-input text-xs ${COMPANY_FOCUS_PLUM}`}
                />
                <button
                  type="button"
                  onClick={addCultureItem}
                  aria-label="Adicionar compromisso"
                  className={`shrink-0 rounded-full bg-[#9CC322] text-[#1F1F1F] border border-[#1F1F1F] px-3.5 text-xs font-extrabold inline-flex items-center gap-1 hover:opacity-90 ${COMPANY_FOCUS_PLUM}`}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Adicionar</span>
                </button>
              </div>

              {form.culture_highlights.length === 0 ? (
                <p className="text-xs text-[#57454F]">
                  Nenhum compromisso cadastrado ainda. Adicione acima para destacar no perfil.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {form.culture_highlights.map((item) => (
                    <li
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF5D7] border border-[#354707]/30 px-3 py-1 text-xs font-bold text-[#354707]"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeCultureItem(item)}
                        aria-label={`Remover ${item}`}
                        className="rounded-full p-0.5 hover:bg-[#354707]/15"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Card laranja: Áreas de contratação */}
          <section className="overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] flex flex-col">
            <div className="bg-[#F47B20] border-b border-[#1F1F1F] px-5 py-3.5 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1F1F1F]" aria-hidden="true" />
              <h3 className="text-sm font-extrabold text-[#1F1F1F]">
                Áreas de contratação
              </h3>
            </div>

            <div className="p-5 space-y-4 flex-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHiringArea();
                    }
                  }}
                  placeholder="Ex.: Engenharia de Software, Dados, UX..."
                  className={`nisia-input text-xs ${COMPANY_FOCUS_PLUM}`}
                />
                <button
                  type="button"
                  onClick={addHiringArea}
                  aria-label="Adicionar área de contratação"
                  className={`shrink-0 rounded-full bg-[#F47B20] text-[#1F1F1F] border border-[#1F1F1F] px-3.5 text-xs font-extrabold inline-flex items-center gap-1 hover:opacity-90 ${COMPANY_FOCUS_PLUM}`}
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Adicionar</span>
                </button>
              </div>

              {form.hiring_areas.length === 0 ? (
                <p className="text-xs text-[#57454F]">
                  Nenhuma área adicionada ainda. Informe as áreas em que vocês costumam contratar.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {form.hiring_areas.map((area) => (
                    <li
                      key={area}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEBD9] border border-[#6D310D]/30 px-3 py-1 text-xs font-bold text-[#6D310D]"
                    >
                      <span>{area}</span>
                      <button
                        type="button"
                        onClick={() => removeHiringArea(area)}
                        aria-label={`Remover ${area}`}
                        className="rounded-full p-0.5 hover:bg-[#6D310D]/15"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* Barra de ações inferior */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className={`nisia-btn-primary ${COMPANY_FOCUS_PLUM}`}
          >
            {saving ? 'Salvando...' : 'Salvar alterações'}
          </button>

          <button
            type="button"
            onClick={() => {
              setForm(initialForm);
              setFeedback(null);
              setErrorMsg(null);
            }}
            className={`nisia-btn-secondary ${COMPANY_FOCUS_PLUM}`}
          >
            Descartar
          </button>
        </div>
      </form>

      <section className="mt-5 rounded-[20px] border border-[#8E213C]/30 bg-[#FFF8F8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[18px] font-extrabold text-[#8E213C]">Excluir conta empresarial</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[#57454F]">
            Remove permanentemente os dados da empresa, vagas, mensagens e a conta de acesso.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDeleteDialogOpen(true)}
          className="min-h-[44px] rounded-full border border-[#8E213C] bg-[#FFFDFA] px-5 text-sm font-extrabold text-[#8E213C] inline-flex items-center justify-center gap-2 hover:bg-[#FCE9EB]"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>Excluir conta</span>
        </button>
      </section>

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        title="Excluir a conta empresarial?"
        description="O perfil da empresa, vagas publicadas, mensagens e dados associados serão removidos permanentemente."
        confirmLabel="Excluir conta empresarial"
        loading={deletingAccount}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={() => void handleDeleteAccount()}
      />
    </CompanyShell>
  );
}