type SummaryCardsProps = {
  totalSessions: number;
  averageSleepMinutes: number;
  averageDeepMinutes: number;
};

export function SummaryCards({ totalSessions, averageSleepMinutes, averageDeepMinutes }: SummaryCardsProps) {
  return (
    <section className="grid grid-2" aria-label="summary cards">
      <article className="card">
        <h3>Total Nights</h3>
        <p>{totalSessions}</p>
      </article>
      <article className="card">
        <h3>Avg Sleep (min)</h3>
        <p>{averageSleepMinutes}</p>
      </article>
      <article className="card">
        <h3>Avg Deep (min)</h3>
        <p>{averageDeepMinutes}</p>
      </article>
    </section>
  );
}
