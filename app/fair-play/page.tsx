import { TopNav } from '@/components/TopNav';

export const metadata = { title: 'Fair play | PULSE' };

export default function FairPlay() {
  const h = 'mb-2 mt-10 font-display text-2xl font-bold';
  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-20">
      <TopNav />
      <article className="max-w-[62ch]">
        <h1 className="mb-4 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">Fair play</h1>
        <p className="text-t2">Rankings are only worth something if the scores behind them are honest. This is how PULSE keeps them that way.</p>

        <h2 className={h}>Every run uses a seed</h2>
        <p className="text-t2">Each run starts from a seed that decides the sequence, the puzzles, the text or the grid. The same seed always produces the same challenge, so a run can be checked later.</p>

        <h2 className={h}>Scores are recalculated, not trusted</h2>
        <p className="text-t2">When ranked play is connected to the server, your browser sends the list of your inputs, not a score. The server replays them with the same game code and works out the score itself. XP is awarded only by the server.</p>

        <h2 className={h}>What can and cannot be proven</h2>
        <p className="text-t2">Memory, Logic and Strategy can be fully replayed. Reflex and Speed cannot prove that a human pressed the keys, so they are checked for impossible values, such as reactions under 100 ms or typing above 250 WPM, and for timing that is too regular to be human. Suspicious runs are held back from leaderboards for review.</p>

        <h2 className={h}>Measurement limits</h2>
        <p className="text-t2">Browsers and screens add small delays, so reaction times differ a little between devices. Everyone is measured the same way, but the numbers are not laboratory grade.</p>

        <h2 className={h}>Removing cheaters</h2>
        <p className="text-t2">Raw inputs are kept for 30 days and leaderboards are built from stored runs. A removed run is removed from every ranking.</p>
      </article>
    </main>
  );
}
