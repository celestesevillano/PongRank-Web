import {
  CircleUser,
  House,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Swords,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

import { isSystemAdmin } from '@/components/common/admin-route';
import { Lockup } from '@/components/brand/logo';
import { useSession } from '@/context/session';
import { paths } from '@/routes/paths';

type NavItem = { to: string; label: string; Icon: LucideIcon; end?: boolean; section?: string[] };

const LINKS: NavItem[] = [
  { to: paths.home, label: 'Inicio', Icon: House, end: true, section: [paths.statistics] },
  { to: paths.social, label: 'Social', Icon: MessageCircle },
  { to: paths.matches, label: 'Partidas', Icon: Swords },
  { to: paths.ranking, label: 'Ranking', Icon: Trophy },
  { to: paths.profile, label: 'Perfil', Icon: CircleUser },
];

export function Navbar() {
  const { player, signOut } = useSession();
  const links = isSystemAdmin(player?.role)
    ? [...LINKS, { to: paths.admin, label: 'Admin', Icon: ShieldCheck }]
    : LINKS;
  const { pathname } = useLocation();
  const inSection = (link: NavItem) =>
    link.section?.some((path) => pathname.startsWith(path)) ?? false;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-8">
          <NavLink to={paths.home} aria-label="PongRank · inicio" className="shrink-0">
            <Lockup size={19} />
          </NavLink>

          <nav aria-label="Principal" className="hidden gap-0.5 sm:flex">
            {links
              .filter((link) => link.to !== paths.profile)
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className="relative rounded-md px-3 py-2 text-[14px] font-semibold"
                >
                  {({ isActive }) => (
                    <DesktopLink link={link} active={isActive || inSection(link)} />
                  )}
                </NavLink>
              ))}
          </nav>

          <div className="flex items-center gap-1.5">
            {isSystemAdmin(player?.role) && (
              <NavLink
                to={paths.admin}
                className="rounded-md p-2 text-muted transition hover:bg-sunken hover:text-ink sm:hidden"
                aria-label="Administración"
              >
                <ShieldCheck className="size-5" />
              </NavLink>
            )}

            <NavLink
              to={paths.profile}
              aria-label="Mi perfil"
              className={({ isActive }) =>
                `hidden max-w-44 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-1.5 text-[14px] font-semibold transition sm:flex ${
                  isActive
                    ? 'border-brand-line bg-brand-soft text-brand-strong'
                    : 'border-line bg-card text-ink hover:border-line-strong hover:bg-sunken'
                }`
              }
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">
                {initials(player?.name)}
              </span>
              <span className="truncate">{firstName(player?.name)}</span>
            </NavLink>

            <button
              type="button"
              onClick={() => void signOut()}
              className="flex min-h-10 items-center gap-1.5 rounded-md px-2.5 text-[14px] font-medium text-muted transition hover:bg-sunken hover:text-ink"
            >
              <LogOut aria-hidden className="size-4" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Barra inferior en móvil: el activo se marca con una línea arriba,
          no con un círculo de color. Menos ruido, se lee igual de rápido. */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        <ul className="grid grid-cols-5">
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className="relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold"
              >
                {({ isActive }) => <MobileLink link={link} active={isActive || inSection(link)} />}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

const firstName = (name?: string) => name?.trim().split(/\s+/)[0] ?? 'Perfil';

const initials = (name?: string) =>
  (name ?? '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

function DesktopLink({ link, active }: { link: NavItem; active: boolean }) {
  return (
    <>
      {active && (
        <span aria-hidden className="nav-pill absolute inset-0 rounded-md bg-brand-soft" />
      )}
      <span
        className={`relative flex items-center gap-1.5 ${
          active ? 'text-brand-strong' : 'text-muted hover:text-ink'
        }`}
      >
        <link.Icon aria-hidden className="size-4" strokeWidth={active ? 2.4 : 2} />
        {link.label}
      </span>
    </>
  );
}

function MobileLink({ link, active }: { link: NavItem; active: boolean }) {
  return (
    <>
      {active && (
        <span
          aria-hidden
          className="nav-pill absolute top-0 h-[3px] w-9 rounded-b-full bg-brand"
        />
      )}
      <link.Icon
        aria-hidden
        className={`size-[21px] ${active ? 'text-brand' : 'text-faint'}`}
        strokeWidth={active ? 2.4 : 2}
      />
      <span className={active ? 'text-brand-strong' : 'text-muted'}>{link.label}</span>
    </>
  );
}
