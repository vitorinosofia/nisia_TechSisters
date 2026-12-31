import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, User } from 'lucide-react';

interface TopBarProps {
  variant?: 'home' | 'default';
  centerSlot?: ReactNode;
  isCompanyArea?: boolean;
}

function NisiaAsterisk({ className = 'w-6 h-6 lg:w-7 lg:h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M16 2V30M4.5 8.5L27.5 23.5M27.5 8.5L4.5 23.5"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TopBar({
  variant = 'default',
  centerSlot,
  isCompanyArea = false,
}: TopBarProps) {
  if (variant === 'home') {
    return (
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-16 pt-3.5 pb-2 flex items-center justify-between gap-2 lg:grid lg:grid-cols-3">
        <div className="hidden lg:block" aria-hidden="true" />

        <Link
          to="/"
          className="lg:justify-self-center text-[24px] sm:text-[28px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]"
        >
          <NisiaAsterisk className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />
          <span>nísia</span>
        </Link>

        <Link
          to="/entrar"
          aria-label="Entrar ou criar conta"
          className="lg:justify-self-end bg-[#9CC322] text-[#6B0F62] border-[1.5px] border-[#1F1F1F] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]"
        >
          <span className="sm:hidden">Entrar</span>
          <span className="hidden sm:inline">Entrar / Criar conta</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex items-center justify-between gap-4">
      <Link
        to={isCompanyArea ? '/empresas/dashboard' : '/'}
        className="text-[24px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] text-[#6B0F62] flex items-center gap-1.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]"
      >
        <NisiaAsterisk className="w-5 h-5 lg:w-7 lg:h-7" />
        <span>nísia</span>
      </Link>

      {!isCompanyArea && (
        <>
          <div className="hidden lg:flex justify-center flex-1">
            {centerSlot}
          </div>

          <Link
            to="/perfil"
            className="bg-[#9CC322] text-[#6B0F62] border-[1.5px] border-[#1F1F1F] rounded-full px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823]"
          >
            <span>Meu perfil</span>
            <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </>
      )}
    </div>
  );
}