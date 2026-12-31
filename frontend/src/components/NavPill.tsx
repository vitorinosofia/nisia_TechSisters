import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Análise', shortLabel: 'Análise', path: '/analise' },
  { label: 'Trilhas de aprendizagem', shortLabel: 'Trilhas', path: '/trilhas' },
  { label: 'Vagas de trabalho', shortLabel: 'Vagas', path: '/vagas' },
  { label: 'Para empresas', shortLabel: 'Para empresas', path: '/empresas' },
];

export function NavPill({ className = '' }: { className?: string }) {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegação principal"
      className={`flex flex-nowrap items-center justify-between gap-1 sm:gap-2.5 lg:gap-3 bg-[#F78AD0] border border-[#1F1F1F] rounded-full px-2 sm:px-4 lg:px-5 py-2.5 sm:py-3 lg:py-2 w-full lg:w-auto max-w-full ${className}`}
    >
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.path || pathname.startsWith(`${item.path}/`);

        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={isActive ? 'page' : undefined}
            className={`text-[11px] min-[390px]:text-xs sm:text-xs lg:text-[14px] px-2.5 sm:px-3.5 lg:px-4 py-1.5 sm:py-2 lg:py-1.5 rounded-full whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1F1F] ${
              isActive
                ? 'bg-[#6B0F62] text-[#FFFDFA] font-extrabold'
                : 'text-[#1F1F1F] font-bold hover:bg-[#FAF6F0]/45'
            }`}
          >
            <span className="sm:hidden">{item.shortLabel}</span>
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}