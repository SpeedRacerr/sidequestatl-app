// Weeks run Monday through Sunday.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function weekRangeLabel(now: Date = new Date()): string {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysSinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const startLabel = `${MONTHS[start.getMonth()]} ${start.getDate()}`;
  const endLabel =
    start.getMonth() === end.getMonth() ? `${end.getDate()}` : `${MONTHS[end.getMonth()]} ${end.getDate()}`;
  return `Week of ${startLabel} – ${endLabel}`;
}

export function expiresLabel(now: Date = new Date()): string {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
  return `Expires ${MONTHS[end.getMonth()]} ${end.getDate()}`;
}

// Placeholder until the weekly bonus is stored in Firebase alongside the quests.
export const BONUS_REWARD = 'Free Wine & Paint ATL Experience';

// The Monday that starts the current week, as YYYY-MM-DD. Completions are grouped by this.
export function weekId(now: Date = new Date()): string {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const mm = String(start.getMonth() + 1).padStart(2, '0');
  const dd = String(start.getDate()).padStart(2, '0');
  return `${start.getFullYear()}-${mm}-${dd}`;
}
