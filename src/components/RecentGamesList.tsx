import { DIFFICULTY_SPECS } from '../game/constants';
import { rankRecentGames } from '../game/logic';
import { RecentGameEntry } from '../game/types';

interface RecentGamesListProps {
  games: RecentGameEntry[];
  highlightId?: string;
  compact?: boolean;
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function RecentGamesList({ games, highlightId, compact = false }: RecentGamesListProps) {
  const ranked = rankRecentGames(games);

  if (ranked.length === 0) {
    return (
      <p
        data-testid="recent-games-empty"
        className="py-3 text-center text-xs font-medium text-[var(--ink-soft)]"
      >
        Пока нет завершённых игр
      </p>
    );
  }

  return (
    <div
      data-testid="recent-games-list"
      className="overflow-hidden rounded-lg border border-[var(--card-border)]/25 bg-[var(--surface-muted)]/60"
    >
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--card-border)]/20 text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
            <th className="py-1.5 pl-2.5 pr-1 w-7">#</th>
            <th className="py-1.5 px-1.5">СЧЁТ</th>
            <th className="py-1.5 px-1.5">ВОЛНА</th>
            <th className="py-1.5 px-1.5">РЕЖИМ</th>
            {!compact && <th className="py-1.5 px-1.5 text-right">КУБИКОВ</th>}
            <th className="py-1.5 pl-1.5 pr-2.5 text-right">ВРЕМЯ</th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((entry, idx) => {
            const isCurrent = Boolean(highlightId && entry.id === highlightId);
            const modeClass =
              entry.difficulty === 'impossible'
                ? 'text-[#E11D48]'
                : entry.difficulty === 'custom'
                  ? 'text-[#8B5CF6]'
                  : 'text-[var(--ink-soft)]';
            const rankClass =
              idx === 0
                ? 'text-[#D97706]'
                : idx === 1
                  ? 'text-[#64748B]'
                  : idx === 2
                    ? 'text-[#B45309]'
                    : 'text-[var(--ink-soft)]';
            return (
              <tr
                key={entry.id}
                data-testid="recent-game-row"
                data-current={isCurrent ? 'true' : undefined}
                className={`border-b border-[var(--card-border)]/12 last:border-b-0 ${
                  isCurrent ? 'bg-[#2563EB]/14' : ''
                }`}
              >
                <td className={`py-1.5 pl-2.5 pr-1 font-mono font-extrabold tabular ${rankClass}`}>
                  {idx + 1}
                </td>
                <td className="py-1.5 px-1.5 font-mono font-extrabold text-[var(--ink)] tabular">
                  {entry.score}
                </td>
                <td className="py-1.5 px-1.5 font-mono font-semibold text-[var(--ink-soft)] tabular">
                  {entry.wave}
                </td>
                <td className={`py-1.5 px-1.5 font-bold whitespace-nowrap ${modeClass}`}>
                  {DIFFICULTY_SPECS[entry.difficulty].label}
                  {entry.mode === 'defense' ? ' · База' : entry.mode === 'attack' ? ' · Атака' : ''}
                </td>
                {!compact && (
                  <td className="py-1.5 px-1.5 text-right font-mono font-semibold text-[var(--ink-soft)] tabular">
                    {entry.kills}
                  </td>
                )}
                <td className="py-1.5 pl-1.5 pr-2.5 text-right font-mono font-semibold text-[var(--ink-soft)] tabular">
                  {formatDuration(entry.elapsedTime)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
