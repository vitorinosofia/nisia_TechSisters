import { Link } from 'react-router-dom';

export function RecommendationCard() {
  return (
    <article className="bg-[#6B0F62] text-white border-[1.5px] border-[#1F1F1F] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
            Recomendação nísia
          </p>
          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="w-6 h-6 shrink-0 text-white"
          >
            <path
              d="M16 2V30M4.5 8.5L27.5 23.5M27.5 8.5L4.5 23.5"
              stroke="currentColor"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h3 className="text-xl sm:text-2xl font-extrabold mt-4 leading-tight">
          Não sabe por onde começar?
        </h3>

        <p className="text-xs text-white/85 mt-2.5 leading-relaxed">
          Compare seu currículo com uma vaga e descubra o que estudar.
        </p>
      </div>

      <Link
        to="/analise"
        className="mt-5 inline-flex items-center justify-center bg-white text-[#6B0F62] text-xs font-extrabold px-4 py-2.5 rounded-full border border-[#1F1F1F] hover:bg-[#F78AD0] hover:text-[#1F1F1F] transition-colors self-start"
      >
        Fazer nova análise ↗
      </Link>
    </article>
  );
}