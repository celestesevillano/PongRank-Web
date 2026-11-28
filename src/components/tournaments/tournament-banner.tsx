import { CalendarClock, Swords, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';

import { PageBanner } from '@/components/common/page-banner';
import type { Tournament } from '@/services/tournaments.service';
import { FORMAT_LABELS } from '@/utils/match-status';

export function tournamentStatusLabel(tournament: Pick<Tournament, 'status' | 'directElimination'>) {
  if (tournament.status === 'FINISHED') return 'Finalizado';
  if (tournament.directElimination || tournament.status === 'KNOCKOUT_STAGE') return 'Llave publicada';
  if (tournament.status === 'GROUP_STAGE') return 'En curso';
  return 'Borrador';
}

export function formatTournamentDate(startDate?: string | null) {
  if (!startDate) return null;
  return new Date(`${startDate}-05:00`).toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'medium', timeStyle: 'short' });
}

export function TournamentBanner({ tournament, children }: { tournament: Tournament; children?: ReactNode }) {
  const date = formatTournamentDate(tournament.startDate);
  return (
    <PageBanner
      title={tournament.name}
      eyebrow={tournamentStatusLabel(tournament)}
      Icon={Trophy}
      tone="gold"
      prominent
    >
      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-white/75">
        {date && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock aria-hidden className="size-4" /> {date}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <Swords aria-hidden className="size-4" /> {FORMAT_LABELS[tournament.matchFormat]}
        </span>
      </div>
      {tournament.winner && (
        <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[14px] font-bold text-white">
          <Trophy aria-hidden className="size-4" /> Campeón: {tournament.winner.name}
        </p>
      )}
      {children}
    </PageBanner>
  );
}
