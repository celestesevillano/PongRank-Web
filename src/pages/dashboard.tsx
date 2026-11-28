import { Bot, ChartNoAxesColumnIncreasing, ChevronRight, Plus, RotateCw, Search, Trophy, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { ShortcutBanner } from '@/components/home/shortcut-banner';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';
import { usePlan } from '@/context/plan';
import { useSession } from '@/context/session';
import { useFetch } from '@/hooks/use-fetch';
import { HomeArt } from '@/lib/plans';
import { paths } from '@/routes/paths';
import { authService } from '@/services/auth.service';
import { communitiesService } from '@/services/communities.service';
import { matchesService } from '@/services/matches.service';
import type { MatchResponse } from '@/types/api';
import { isRetryable } from '@/utils/api-error';
import { matchPerspective } from '@/utils/match-status';

const RANKING_LOOKUP_SIZE = 100;
const RECENT_MATCHES = 3;

export default function DashboardPage() {
  const { player } = useSession();
  const { plan, openPlans } = usePlan();
  const navigate = useNavigate();
  const playerId = player!.id;
  const statisticsLocked = !plan || plan.plan === 'FREEMIUM';
  const firstName = player!.name.trim().split(/\s+/)[0] || 'jugador';

  const active = useFetch((signal) => matchesService.active(playerId, signal), [playerId]);
  const rating = useFetch((signal) => authService.me(signal), [playerId]);
  const standing = useFetch(async (signal) => {
    const [community] = await communitiesService.mine(signal);
    if (!community) return null;
    const page = await communitiesService.ranking(community.id, { page: 0, size: RANKING_LOOKUP_SIZE }, signal);
    return { name: community.name, position: page.content.find((entry) => entry.playerId === playerId)?.position ?? null };
  }, [playerId]);
  const recent = useFetch((signal) => matchesService.byPlayer(playerId, { status: 'CONFIRMED', page: 0, size: RECENT_MATCHES, sort: 'lastConfirmed' }, signal), [playerId]);

  const currentRating = rating.data?.ratingGlicko ?? player!.ratingGlicko;
  const toReview = (active.data ?? []).filter((match) => matchPerspective(match, playerId).awaitingMyReview);
  const recentMatches = recent.data?.content ?? [];

  const hasActivity = recentMatches.length > 0 || Boolean(recent.error);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-[34px] leading-tight font-extrabold sm:text-5xl">
          Hola, <span className="text-accent">{firstName}</span>
        </h1>
        <div className="flex gap-2">
          <ButtonLink to={paths.newMatch} icon={Plus} className="min-h-12 flex-1 sm:min-w-48 sm:flex-none">
            Nueva partida
          </ButtonLink>
          <ButtonLink to={paths.findMatch} variant="secondary" icon={Search} className="min-h-12 flex-1 sm:min-w-48 sm:flex-none">
            Buscar partida
          </ButtonLink>
        </div>
      </div>

      {toReview.length > 0 && (
        <Link
          to={paths.matchDetail(toReview[0].id)}
          className="flex items-center justify-between gap-3 rounded-2xl border border-brand/60 bg-brand/10 px-4 py-3 transition hover:bg-brand/20"
        >
          <span className="text-sm">
            <strong>{toReview.length === 1 ? 'Tienes un resultado por confirmar' : `Tienes ${toReview.length} resultados por confirmar`}</strong>
            <span className="text-muted"> · Tu rival ya registró el marcador.</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-accent">
            Revisar <ChevronRight aria-hidden className="size-4" />
          </span>
        </Link>
      )}

      <div className={`grid items-stretch gap-6 ${hasActivity ? 'lg:grid-cols-[1.7fr_1fr]' : ''}`}>
        <div className="flex flex-col gap-6">
          <section
            aria-label="Tu rating"
            className="table-felt relative overflow-hidden rounded-lg p-6 text-white shadow-card sm:p-8"
          >
            <span aria-hidden className="table-lines absolute inset-0 opacity-40" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="text-[12px] font-bold tracking-[0.09em] text-white/70 uppercase">
                  Rating actual
                </p>
                <p className="tnum mt-1 text-[56px] leading-none font-extrabold sm:text-[68px]">
                  {Math.round(currentRating)}
                </p>
              </div>
              {standing.data?.position != null && (
                <div className="min-w-0 shrink-0 border-t border-white/20 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                  <p className="tnum text-[22px] leading-none font-extrabold">
                    Puesto&nbsp;#{standing.data.position}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[14px] text-white/70">
                    {standing.data.name}
                  </p>
                </div>
              )}
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 [&>*]:min-h-36">
            <ShortcutBanner
              title="Estadísticas"
              subtitle={statisticsLocked ? 'Requiere Básico' : 'Tu progreso'}
              locked={statisticsLocked}
              Icon={ChartNoAxesColumnIncreasing}
              artwork={HomeArt.statistics}
              onClick={() => (statisticsLocked ? openPlans() : navigate(paths.statistics))}
            />
            <ShortcutBanner title="Coach" subtitle="Solo en la app" locked Icon={Bot} artwork={HomeArt.coach} coach />
          </div>
        </div>

        {hasActivity && (
          <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5" aria-labelledby="activity-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="activity-title" className="text-lg font-extrabold">
                Tu actividad
              </h2>
              <Link to={paths.matches} className="flex min-h-11 items-center gap-1 font-bold text-accent">
                Ver partidas <ChevronRight aria-hidden className="size-4" />
              </Link>
            </div>
            {recent.error ? (
              <div className="flex flex-col items-start gap-2 rounded-[14px] border border-line bg-card p-3">
                <p className="text-[15px] text-muted">{recent.error.message}</p>
                {isRetryable(recent.error) && (
                  <Button variant="secondary" icon={RotateCw} onClick={recent.refetch}>
                    Reintentar
                  </Button>
                )}
              </div>
            ) : (
              recentMatches.map((match) => <ActivityTile key={match.id} match={match} playerId={playerId} />)
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function ActivityTile({ match, playerId }: { match: MatchResponse; playerId: number }) {
  const isPlayer1 = match.player1.id === playerId;
  const rival = isPlayer1 ? match.player2 : match.player1;
  const won = match.winnerId === playerId;
  const delta = isPlayer1 ? match.ratingDeltaP1 : match.ratingDeltaP2;
  const points = delta != null ? Math.round(delta) : null;
  const Icon = won ? Trophy : X;

  return (
    <Link
      to={paths.matchDetail(match.id)}
      className={`flex min-h-12 items-center gap-2 rounded-[14px] border px-4 py-2 transition hover:brightness-125 ${won ? 'border-[#D7E2EE] bg-[#E9EFF6]' : 'border-[#F3C0BF] bg-[#FDECEB]'}`}
    >
      <span className={`rounded-lg p-2 ${won ? 'bg-[#D3EDF4]' : 'bg-[#FBDCDA]'}`}>
        <Icon aria-hidden className={`size-4.5 ${won ? 'text-accent' : 'text-[#C8403F]'}`} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-extrabold ${won ? 'text-accent' : 'text-[#C8403F]'}`}>{won ? 'Victoria' : 'Derrota'}</span>
        <span className="block truncate text-[13px] text-[#55697C]">
          {rival?.name ?? 'Rival'}
          {match.scoreSummary ? ` · ${match.scoreSummary}` : ''}
        </span>
      </span>
      {points !== null && (
        <span className={`shrink-0 font-extrabold tabular-nums ${points < 0 ? 'text-[#C8403F]' : 'text-accent'}`}>
          {points > 0 ? '+' : ''}
          {points} pts
        </span>
      )}
    </Link>
  );
}
