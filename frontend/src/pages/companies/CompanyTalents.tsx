import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Search } from 'lucide-react';
import { CompanyShell, COMPANY_FOCUS_PLUM } from '../../components/CompanyShell';
import { TALENTS, TALENT_LEVELS, type CompanyTalent } from '../../data/companyTalents';
import {
  listSavedTalents,
  toggleSavedTalent,
  type SavedTalentRecord,
} from '../../lib/savedTalents';

export function CompanyTalents() {
  const searchId = useId();
  const levelId = useId();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('Todas');
  const [onlySaved, setOnlySaved] = useState(false);
  const [savedTalents, setSavedTalents] = useState<SavedTalentRecord[]>([]);

  useEffect(() => {
    void (async () => {
      const items = await listSavedTalents();
      setSavedTalents(items);
    })();
  }, []);

  const savedIds = useMemo(
    () => new Set(savedTalents.map((item) => item.talent_id)),
    [savedTalents],
  );

  async function handleToggleTalent(talent: CompanyTalent | SavedTalentRecord) {
    const id = 'id' in talent ? talent.id : talent.talent_id;
    const payload =
      'id' in talent
        ? {
            talent_id: talent.id,
            talent_name: talent.name,
            talent_role: talent.role,
            talent_level: String(talent.level),
            talent_location: talent.location,
            talent_match: talent.match,
            talent_skills: talent.skills,
          }
        : {
            talent_id: talent.talent_id,
            talent_name: talent.talent_name,
            talent_role: talent.talent_role,
            talent_level: talent.talent_level,
            talent_location: talent.talent_location,
            talent_match: talent.talent_match,
            talent_skills: talent.talent_skills,
          };

    const result = await toggleSavedTalent(payload);
    setSavedTalents(result.items);
  }

  const filtered = useMemo(
    () =>
      TALENTS.filter((talent) => {
        if (onlySaved && !savedIds.has(talent.id)) return false;
        const searchable = `${talent.name} ${talent.role} ${talent.skills.join(' ')}`.toLowerCase();
        return (
          searchable.includes(search.toLowerCase()) &&
          (level === 'Todas' || talent.level === level)
        );
      }),
    [search, level, onlySaved, savedIds],
  );

  return (
    <CompanyShell title="Encontrar talentos" active="talents">
      <section className="nisia-card p-4 mb-5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor={searchId} className="sr-only">
              Buscar talentos por cargo, habilidade ou nome
            </label>
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#57454F] pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={searchId}
              className={`nisia-input pl-11! ${COMPANY_FOCUS_PLUM}`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cargo, habilidade ou nome..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor={levelId} className="sr-only">
              Filtrar por senioridade
            </label>
            <select
              id={levelId}
              className={`nisia-input md:w-[220px] ${COMPANY_FOCUS_PLUM}`}
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              <option value="Todas">Todas</option>
              {TALENT_LEVELS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={onlySaved}
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`rounded-full border border-[#1F1F1F] px-4 py-2.5 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${COMPANY_FOCUS_PLUM} ${
                onlySaved
                  ? 'bg-[#6B0F62] text-[#FFFDFA]'
                  : 'bg-[#FFFDFA] text-[#251823] hover:bg-[#F78AD0]/30'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${onlySaved ? 'fill-[#F78AD0] text-[#FFFDFA]' : ''}`}
                aria-hidden="true"
              />
              <span>Salvas ({savedTalents.length})</span>
            </button>
          </div>
        </div>
      </section>

      {savedTalents.length > 0 && (
        <section
          aria-label="Candidatas salvas"
          className="mb-6 overflow-hidden rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA]"
        >
          <div className="bg-[#F78AD0] border-b border-[#1F1F1F] px-5 py-3 flex items-center justify-between gap-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#1F1F1F]">
              Candidatas salvas ({savedTalents.length})
            </h2>
            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`rounded-full bg-[#FFFDFA] border border-[#1F1F1F] px-3 py-0.5 text-[11px] font-extrabold text-[#6B0F62] ${COMPANY_FOCUS_PLUM}`}
            >
              {onlySaved ? 'Mostrar todas' : 'Filtrar só salvas'}
            </button>
          </div>

          <div className="p-4 flex gap-3 overflow-x-auto">
            {savedTalents.map((item) => (
              <div
                key={item.talent_id}
                className="min-w-[240px] shrink-0 rounded-[16px] border border-[#1F1F1F] bg-[#FAF6F0] p-3.5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-[#251823] truncate">
                      {item.talent_name}
                    </p>
                    {typeof item.talent_match === 'number' && (
                      <span className="rounded-full bg-[#EFF5D7] border border-[#354707]/25 px-2 py-0.5 text-[10px] font-extrabold text-[#354707]">
                        {item.talent_match}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-[#57454F] truncate mt-0.5">
                    {[item.talent_role, item.talent_level].filter(Boolean).join(' · ')}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/empresas/talentos/${item.talent_id}`}
                    className={`text-xs font-extrabold text-[#6B0F62] hover:underline ${COMPANY_FOCUS_PLUM}`}
                  >
                    Ver perfil
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleToggleTalent(item)}
                    aria-label={`Remover ${item.talent_name} das salvas`}
                    className={`rounded-full border border-[#1F1F1F] bg-[#FFFDFA] px-2.5 py-1 text-[11px] font-bold text-[#8E213C] ${COMPANY_FOCUS_PLUM}`}
                  >
                    Remover ♥
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="text-xs font-bold text-[#57454F] mb-3">
        {filtered.length} {filtered.length === 1 ? 'talento encontrado' : 'talentos encontrados'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((talent) => {
          const isSaved = savedIds.has(talent.id);

          return (
            <article key={talent.id} className="nisia-card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#F4E7F1] border border-[#DACECA] flex items-center justify-center text-sm font-extrabold text-[#6B0F62]">
                    {talent.initials}
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-[#6B0F62]">{talent.name}</h2>
                    <p className="text-xs text-[#57454F]">{talent.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-[#EFF5D7] text-[#354707] px-2.5 py-1 text-xs font-extrabold">
                    {talent.match}%
                  </span>
                  <button
                    type="button"
                    aria-pressed={isSaved}
                    aria-label={
                      isSaved ? `Remover ${talent.name} dos favoritos` : `Salvar ${talent.name}`
                    }
                    onClick={() => void handleToggleTalent(talent)}
                    className={`w-8 h-8 rounded-full border border-[#1F1F1F] inline-flex items-center justify-center transition-colors ${COMPANY_FOCUS_PLUM} ${
                      isSaved ? 'bg-[#F78AD0] text-[#1F1F1F]' : 'bg-[#FFFDFA] text-[#57454F]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${isSaved ? 'fill-[#6B0F62] text-[#6B0F62]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm font-extrabold text-[#251823]">
                {talent.role} · {talent.level}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Competências">
                {talent.skills.slice(0, 3).map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-[#FAF6F0] border border-[#DACECA] px-2.5 py-1 text-[11px] font-bold text-[#57454F]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>

              <Link
                to={`/empresas/talentos/${talent.id}`}
                className={`nisia-btn-secondary mt-auto pt-5 w-full ${COMPANY_FOCUS_PLUM}`}
              >
                Ver perfil
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </CompanyShell>
  );
}