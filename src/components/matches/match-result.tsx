import { MatchState } from '@/components/matches/match-state';
import type { SetScore } from '@/types/api';

type MatchResultProps = { title: string; message?: string; art: string; score?: string | null; sets: SetScore[]; reverse?: boolean; gold?: boolean };

export function MatchResult({ title, message, art, score, sets, reverse = false, gold = false }: MatchResultProps) {
  return (
    <div
      className={`rounded-lg border py-2 shadow-card ${
        gold ? 'border-gold-line bg-gold-soft' : 'border-line bg-card'
      }`}
    >
      <MatchState title={title} message={message} art={art}>
        {score && (
          <p
            className={`tnum text-[52px] leading-none font-extrabold tracking-[-0.03em] ${
              gold ? 'text-gold' : 'text-brand'
            }`}
          >
            {score}
          </p>
        )}
        {sets.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-1.5" aria-label="Sets">
            {sets.map((set) => (
              <li
                key={set.setNumber}
                className="tnum rounded-md border border-line bg-canvas px-2 py-1 text-[13px] font-medium text-muted"
              >
                <span className="text-faint">Set {set.setNumber}</span>{' '}
                {reverse ? set.scorePlayer2 : set.scorePlayer1}–
                {reverse ? set.scorePlayer1 : set.scorePlayer2}
              </li>
            ))}
          </ul>
        )}
      </MatchState>
    </div>
  );
}
