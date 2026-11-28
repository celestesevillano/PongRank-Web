/**
 * Lógica pura de las demostraciones de la portada. No llama a la red, no
 * guarda nada y no toca el ranking real: son ejemplos para que quien llega
 * pueda probar cómo funciona PongRank antes de crear una cuenta.
 *
 * El cálculo de puntos es una aproximación ilustrativa (tipo Elo). El rating
 * oficial usa Glicko-2 y se calcula en el servidor.
 */

export const RATING_MIN = 1;
export const RATING_MAX = 2800;
export const RIVAL_RANGE = 150;
const K_FACTOR = 32;

export type RivalGroup = 'comunidad' | 'amigos' | 'libres';

export type Player = {
  name: string;
  rating: number;
  place: string;
  when: string;
  group: RivalGroup;
};

export function levelLabel(rating: number): string {
  if (rating < 1200) return 'Nivel principiante';
  if (rating < 1800) return 'Nivel intermedio';
  if (rating < 2300) return 'Nivel avanzado';
  return 'Nivel experto';
}

export function expectedScore(rating: number, opponent: number): number {
  return 1 / (1 + 10 ** ((opponent - rating) / 400));
}

/** Puntos que ganas o pierdes (ilustrativo). Ganar a alguien más fuerte da más. */
export function ratingDelta(rating: number, opponent: number, won: boolean): number {
  return Math.round(K_FACTOR * ((won ? 1 : 0) - expectedScore(rating, opponent)));
}

/** Jugadores dentro del rango de tu nivel, del más parecido al más lejano. */
export function rivalsInRange(
  players: readonly Player[],
  rating: number,
  group?: RivalGroup,
  range = RIVAL_RANGE,
): Player[] {
  return players
    .filter((p) => Math.abs(p.rating - rating) <= range && (group === undefined || p.group === group))
    .sort((a, b) => Math.abs(a.rating - rating) - Math.abs(b.rating - rating));
}

/* ───────── Planes ───────── */

export type PlanTier = 0 | 1 | 2 | 3;
export type SpaceCap = 2 | 4 | 6;
export type PlanNeeds = { stats: boolean; coach: boolean; club: boolean; spaces: SpaceCap };

/** 0 Free, 1 Básico, 2 Pro, 3 Enterprise: el plan más bajo que cubre lo que marcas. */
export function recommendedPlan({ stats, coach, club, spaces }: PlanNeeds): PlanTier {
  if (club) return 3;
  if (coach || spaces > 4) return 2;
  if (stats || spaces > 2) return 1;
  return 0;
}

/* ───────── Torneo ───────── */

/** Cada ronda es una fila; la última tiene un solo valor: el campeón. */
export type Bracket = (string | null)[][];

export function newBracket(players: readonly string[]): Bracket {
  const rounds: Bracket = [[...players]];
  for (let size = players.length / 2; size >= 1; size /= 2) {
    rounds.push(Array.from({ length: size }, () => null));
  }
  return rounds;
}

/** Un cruce se puede decidir cuando están sus dos jugadores y aún no tiene ganador. */
export function canDecide(bracket: Bracket, round: number, match: number): boolean {
  const next = bracket[round + 1];
  if (next === undefined || next[match] !== null) return false;
  return bracket[round][match * 2] !== null && bracket[round][match * 2 + 1] !== null;
}

/** Devuelve una llave nueva con el ganador del cruce ya avanzado. */
export function decide(bracket: Bracket, round: number, match: number, side: 0 | 1): Bracket {
  if (!canDecide(bracket, round, match)) return bracket;
  const winner = bracket[round][match * 2 + side];
  return bracket.map((row, r) => (r === round + 1 ? row.map((v, m) => (m === match ? winner : v)) : row));
}

export function champion(bracket: Bracket): string | null {
  return bracket[bracket.length - 1][0];
}

/* ───────── Coach ───────── */

export type KneeTone = 'low' | 'ok' | 'high';

export function kneeFeedback(angle: number): { tone: KneeTone; text: string } {
  if (angle < 100) return { tone: 'low', text: 'Demasiada flexión: sube un poco.' };
  if (angle <= 130) return { tone: 'ok', text: 'Excelente flexión de rodilla.' };
  return { tone: 'high', text: 'Flexiona más las rodillas.' };
}

export const hipRotation = (angle: number): number => Math.round(8 + (175 - angle) * 0.18);

export function torsoLabel(angle: number): string {
  if (angle < 100) return 'Adelante';
  if (angle > 150) return 'Atrás';
  return 'Centro';
}

type Point = { x: number; y: number };

/** Puntos del dibujo de la pierna (muslo vertical, pantorrilla según el ángulo de la rodilla). */
export function legGeometry(angle: number) {
  const hip: Point = { x: 110, y: 34 };
  const knee: Point = { x: 110, y: 112 };
  const shank = 84;
  const arc = 30;
  const rad = (angle * Math.PI) / 180;
  const dir = { x: Math.sin(rad), y: -Math.cos(rad) };
  const ankle: Point = { x: knee.x + dir.x * shank, y: knee.y + dir.y * shank };
  const arcEnd: Point = { x: knee.x + dir.x * arc, y: knee.y + dir.y * arc };
  const arcPath = `M${knee.x} ${knee.y} L${knee.x} ${knee.y - arc} A${arc} ${arc} 0 0 1 ${arcEnd.x} ${arcEnd.y} Z`;
  return { hip, knee, ankle, arcPath, label: { x: knee.x - 72, y: knee.y + 8 } };
}
