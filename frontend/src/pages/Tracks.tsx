import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Compass } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { savePendingRedirect } from '../lib/pendingRedirect';
import { PageHeader } from '../components/PageHeader';
import { FilterSidebar } from '../components/FilterSidebar';
import { CatalogCard } from '../components/CatalogCard';
import { RecommendationCard } from '../components/RecommendationCard';
import { baseFrontendWebCourse } from '../data/courses/base-frontend-web';

const TRACKS = [baseFrontendWebCourse];

const AREAS = [
  'Todas',
  'Provas Práticas & IA',
  'Frontend',
  'Backend & Dados',
  'Gestão',
  'Atendimento',
];
const PRACTICE_SEARCH_INDEX =
  'provas praticas logica mental concordancia verbal fala ia simulado';

export function Tracks() {
  const navigate = useNavigate();
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [search, setSearch] = useState('');

  const tracks = TRACKS.filter((item) => item.tipo === 'Trilha');

  const filtered = tracks.filter((track) => {
    const matchArea = selectedArea === 'Todas' || track.area === selectedArea;
    const matchSearch = `${track.titulo} ${track.descricao} ${track.area}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchArea && matchSearch;
  });

  const normalizedSearch = search.trim().toLowerCase();
  const showPracticeCard =
    (selectedArea === 'Todas' || selectedArea === 'Provas Práticas & IA') &&
    (!normalizedSearch ||
      PRACTICE_SEARCH_INDEX.includes(normalizedSearch) ||
      normalizedSearch
        .split(/\s+/)
        .some((term) => PRACTICE_SEARCH_INDEX.includes(term)));

  const totalVisible = filtered.length + (showPracticeCard ? 1 : 0);

  async function handleProtectedNavigate(targetPath: string) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      const pending = { pathname: targetPath };
      savePendingRedirect(pending);
      navigate('/entrar', { state: { from: pending } });
      return;
    }

    navigate(targetPath);
  }

  return (
    <div className="min-w-0 pt-6 sm:pt-10">
      <PageHeader
        eyebrow=""
        title="Trilhas de aprendizagem"
        subtitle="Desenvolva novas habilidades com planos de estudo práticos para cada momento da sua carreira."
        badgeText="Aprenda no seu ritmo"
        badgeColor="pink"
        badgeIcon={<Compass className="w-4 h-4" aria-hidden="true" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[244px_minmax(0,1fr)] gap-6 lg:gap-[22px] items-start">
        <FilterSidebar
          areas={AREAS}
          selectedArea={selectedArea}
          onSelectArea={setSelectedArea}
          search={search}
          onSearchChange={setSearch}
        />

        <section className="min-w-0">
          <p className="text-sm font-bold text-[#251823] mb-4">
            {totalVisible}{' '}
            {totalVisible === 1 ? 'trilha encontrada' : 'trilhas encontradas'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((track, idx) => {
              const totalLessons = track.modulos.reduce(
                (acc, mod) => acc + mod.aulas.length,
                0,
              );
              return (
                <CatalogCard
                  key={track.slug}
                  index={idx}
                  tagLabel="Trilha"
                  category={track.area}
                  meta={`${track.nivel} · ${totalLessons} ${totalLessons === 1 ? 'aula' : 'aulas'}`}
                  title={track.titulo}
                  description={track.descricao}
                  icon={<Compass className="w-4 h-4" aria-hidden="true" />}
                  actionLabel="Começar trilha"
                  onAction={() => void handleProtectedNavigate(`/trilhas/${track.slug}`)}
                />
              );
            })}

            {showPracticeCard && (
              <CatalogCard
                index={1}
                tagLabel="Laboratório IA"
                category="Provas Práticas"
                meta="Interativo · Lógica, Português e Fala"
                title="Simulado de Provas Práticas com IA"
                description="Treine raciocínio lógico, concordância verbal e respostas de fala para entrevistas com dicas e revisão de IA."
                icon={<Brain className="w-4 h-4" aria-hidden="true" />}
                actionLabel="Abrir treino"
                onAction={() => void handleProtectedNavigate('/provas-praticas')}
              />
            )}

            <RecommendationCard />
          </div>
        </section>
      </div>
    </div>
  );
}

export default Tracks;