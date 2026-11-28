import { Link } from 'react-router-dom';

import { SECTION_IDS, SECTION_LINKS } from '@/components/landing/landing-data';
import { SectionMenu } from '@/components/common/section-menu';
import { useActiveSection, useScrollProgress } from '@/lib/landing-scroll';
import { paths } from '@/routes/paths';

export function LandingHeader() {
  const active = useActiveSection(SECTION_IDS);
  const bar = useScrollProgress();

  return (
    <>
      <span ref={bar} aria-hidden className="bar" />
      <header className="head">
        <div className="wrap">
          <Link to="/" aria-label="PongRank, inicio" className="logo-link">
            <img src="/brand/pongrank-wordmark.webp" alt="PongRank" width={180} height={22} />
          </Link>
          <nav aria-label="Secciones" className="nav hidden lg:flex">
            {SECTION_LINKS.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <div className="actions">
            <Link to={paths.login} className="btn ghost sm hidden lg:inline-flex">Entrar</Link>
            <Link to={paths.register} className="btn primary sm">Crear cuenta</Link>
            <SectionMenu links={SECTION_LINKS} active={active}>
              <Link
                to={paths.login}
                className="flex min-h-11 items-center rounded-md px-3 text-[15px] font-semibold text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink"
              >
                Entrar
              </Link>
            </SectionMenu>
          </div>
        </div>
      </header>
    </>
  );
}
