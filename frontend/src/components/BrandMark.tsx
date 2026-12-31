import { Link } from 'react-router-dom';

interface BrandMarkProps {
  to?: string;
  variant?: 'plum' | 'light';
  className?: string;
}

export function BrandMark({
  to = '/',
  variant = 'plum',
  className = '',
}: BrandMarkProps) {
  const colorClass = variant === 'light' ? 'text-[#FAF6F0]' : 'text-[#6B0F62]';

  return (
    <Link
      to={to}
      className={`text-[24px] lg:text-[32px] font-extrabold leading-[1.25] tracking-[-0.07em] ${colorClass} inline-flex items-center gap-1.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#251823] ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 shrink-0"
      >
        <path
          d="M16 2V30M4.5 8.5L27.5 23.5M27.5 8.5L4.5 23.5"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </svg>
      <span>nísia</span>
    </Link>
  );
}