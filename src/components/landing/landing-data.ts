import type { SectionLink } from '@/components/common/section-menu';
import type { Player } from '@/lib/landing-sim';

export const SECTION_LINKS: readonly SectionLink[] = [
  { id: 'rival', label: 'Buscar rival' },
  { id: 'partida', label: 'Partidas' },
  { id: 'social', label: 'Comunidades' },
  { id: 'coach', label: 'Coach' },
  { id: 'planes', label: 'Planes' },
];

export const SECTION_IDS: readonly string[] = SECTION_LINKS.map(({ id }) => id);

/** Jugadores de ejemplo: nombres inventados, no son personas reales. */
export const PLAYERS: readonly Player[] = [
  { name: 'Diego R.', rating: 1980, place: 'UTEC', when: 'Ahora', group: 'comunidad' },
  { name: 'Valeria M.', rating: 1875, place: 'UTEC', when: 'Hoy, 6:00 PM', group: 'comunidad' },
  { name: 'Andrés L.', rating: 1820, place: 'UTEC', when: 'Hoy, 8:30 PM', group: 'comunidad' },
  { name: 'Mateo G.', rating: 1420, place: 'UTEC', when: 'Ahora', group: 'comunidad' },
  { name: 'Ana V.', rating: 1560, place: 'UTEC', when: 'Hoy, 5:30 PM', group: 'comunidad' },
  { name: 'Camila P.', rating: 1650, place: 'Miraflores', when: 'Hoy, 6:00 PM', group: 'amigos' },
  { name: 'Sofía Q.', rating: 1720, place: 'San Isidro', when: 'Mañana, 7:00 PM', group: 'amigos' },
  { name: 'Joaquín T.', rating: 2100, place: 'Lima Open', when: 'Hoy, 8:30 PM', group: 'amigos' },
  { name: 'Lucía F.', rating: 1510, place: 'Libre', when: 'Hoy, 7:00 PM', group: 'libres' },
  { name: 'Renzo S.', rating: 1380, place: 'Libre', when: 'Mañana', group: 'libres' },
  { name: 'Bruno C.', rating: 1250, place: 'Libre', when: 'Hoy, 9:00 PM', group: 'libres' },
  { name: 'Elena D.', rating: 2240, place: 'Libre', when: 'Sábado', group: 'libres' },
];

export const COMMUNITIES: readonly { name: string; members: number }[] = [
  { name: 'UTEC Ping Pong', members: 128 },
  { name: 'Lima Open', members: 212 },
  { name: 'Miraflores Amigos', members: 64 },
  { name: 'San Isidro TT', members: 41 },
  { name: 'Callao Spin Club', members: 27 },
  { name: 'Liga Barranco', members: 53 },
];

export const BRACKET_PLAYERS: readonly string[] = [
  'Diego R.', 'Camila P.', 'Mateo G.', 'Valeria M.', 'Joaquín T.', 'Ana V.', 'Andrés L.', 'Sofía Q.',
];

export const JOIN_REQUESTS: readonly string[] = ['Lucía F.', 'Renzo S.', 'Bruno C.'];

export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: '¿Es gratis?',
    a: 'Sí. El plan Free incluye partidas con doble confirmación, ranking y buscador de rivales, con 2 espacios para comunidades.',
  },
  {
    q: '¿Cómo evitan los resultados falsos?',
    a: 'Una partida solo cuenta cuando tu rival confirma el marcador. Si no coincide, queda en disputa y el ranking no cambia.',
  },
  {
    q: '¿Qué es el rating Glicko-2?',
    a: 'Es un sistema que, además de tu nivel, estima qué tan seguro está de él. Si juegas poco, tu rating se mueve más rápido hasta estabilizarse.',
  },
  {
    q: '¿Necesito ser federado?',
    a: 'No. Si lo eres, puedes indicar tu categoría de la federación al registrarte. Si no, juegas igual.',
  },
  { q: '¿Cómo se paga un plan?', a: 'Con Mercado Pago, de forma segura. Cancelas cuando quieras.' },
];

export type PlanRow = {
  tier: 0 | 1 | 2 | 3;
  name: string;
  tagline: string;
  features: readonly { label: string; included: boolean }[];
  recommended?: boolean;
};

const yes = (label: string) => ({ label, included: true });
const no = (label: string) => ({ label, included: false });

export const PLAN_ROWS: readonly PlanRow[] = [
  {
    tier: 0,
    name: 'Free',
    tagline: 'Para empezar',
    features: [
      yes('2 espacios'), yes('Partidas con doble confirmación'), yes('Ranking y buscador de rivales'),
      no('Estadísticas'), no('Coach virtual'), no('Registrar un club'),
    ],
  },
  {
    tier: 1,
    name: 'Básico',
    tagline: 'Para jugar más',
    features: [
      yes('4 espacios'), yes('Partidas con doble confirmación'), yes('Estadísticas'),
      no('Coach virtual'), no('Registrar un club'),
    ],
  },
  {
    tier: 2,
    name: 'Pro',
    tagline: 'Para mejorar tu juego',
    recommended: true,
    features: [yes('6 espacios'), yes('Estadísticas'), yes('Coach virtual'), no('Registrar un club')],
  },
  {
    tier: 3,
    name: 'Enterprise',
    tagline: 'Para organizadores',
    features: [yes('Tu club y 6 espacios'), yes('Estadísticas'), yes('Coach virtual'), yes('Torneos con llave y avisos')],
  },
];
