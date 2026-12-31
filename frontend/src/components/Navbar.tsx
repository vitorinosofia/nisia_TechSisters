import { useLocation } from 'react-router-dom';
import { TopBar } from './TopBar';
import { NavPill } from './NavPill';

export function Navbar() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isCompanyArea =
    pathname === '/empresas/dashboard' ||
    pathname.startsWith('/empresas/talentos') ||
    pathname.startsWith('/empresas/vagas') ||
    pathname === '/empresas/perfil';

  return (
    <header className="w-full relative z-30 bg-[#FAF6F0]">
      <div className="w-full border-b-[1.5px] border-[#1F1F1F]">
        {isHome ? (
          <TopBar variant="home" />
        ) : (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-16 py-3.5 lg:py-4">
            <TopBar
              variant="default"
              isCompanyArea={isCompanyArea}
              centerSlot={
                isCompanyArea ? null : (
                  <NavPill className="lg:w-[min(780px,58vw)]" />
                )
              }
            />
          </div>
        )}
      </div>

      {!isCompanyArea && (
        <div className="w-full px-3 pt-3 pb-3.5 flex justify-center lg:hidden">
          <NavPill className="max-w-full" />
        </div>
      )}

      {isHome && (
        <div className="hidden lg:flex justify-center w-full absolute left-0 top-full mt-3.5 pointer-events-none">
          <NavPill className="pointer-events-auto lg:w-fit lg:px-10 lg:gap-6" />
        </div>
      )}
    </header>
  );
}