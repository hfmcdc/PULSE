import { Footer } from '@/components/Footer';
import { TopNav } from '@/components/TopNav';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '@/lib/site';

export const metadata = { title: 'Terms | PULSE' };

export default function Terms() {
  const h = 'mb-2 mt-9 font-display text-2xl font-bold';
  const p = 'text-t2';
  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-8">
      <TopNav />
      <article className="max-w-[66ch]">
        <h1 className="mb-2 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">Terms of use</h1>
        <p className="text-sm text-t3">Last updated {LEGAL_UPDATED}</p>

        <h2 className={h}>Using PULSE</h2>
        <p className={p}>PULSE is a free set of short skill games with ratings and leaderboards. By using it you agree to these terms. You must be at least 13 years old.</p>

        <h2 className={h}>Playing fairly</h2>
        <p className={p}>Play the games yourself. Do not use bots, scripts, automation, modified clients, or exploit bugs to change your results. Scores are checked by the server. Scores that look impossible or automated can be held back, removed from leaderboards or your account can be limited or closed, without notice.</p>

        <h2 className={h}>Names and behaviour</h2>
        <p className={p}>Your display name is public. Do not use names that are offensive, hateful, misleading or that pretend to be someone else or the PULSE team. We can change a name or remove it.</p>

        <h2 className={h}>Your account</h2>
        <p className={p}>Keep your sign-in details to yourself. You can delete your account at any time in Settings.</p>

        <h2 className={h}>No guarantees</h2>
        <p className={p}>PULSE is provided as it is. Scores, ratings and rankings may change when the games are corrected or rebalanced. The service may be interrupted or changed, and progress cannot be guaranteed. To the extent the law allows, PULSE is not responsible for losses arising from using the service.</p>

        <h2 className={h}>Contact</h2>
        <p className={p}>Questions about these terms: {CONTACT_EMAIL}.</p>
      </article>
      <Footer />
    </main>
  );
}
