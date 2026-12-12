import { Footer } from '@/components/Footer';
import { TopNav } from '@/components/TopNav';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '@/lib/site';

export const metadata = { title: 'Privacy | PULSE' };

export default function Privacy() {
  const h = 'mb-2 mt-9 font-display text-2xl font-bold';
  const p = 'text-t2';
  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-8">
      <TopNav />
      <article className="max-w-[66ch]">
        <h1 className="mb-2 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">Privacy</h1>
        <p className="text-sm text-t3">Last updated {LEGAL_UPDATED}</p>

        <h2 className={h}>What PULSE collects</h2>
        <p className={p}>When you open PULSE you are given a guest account with a random ID. No name or email is needed to play. If you create an account we also store your email address (or the name and email from your Google account) and the display name you choose.</p>
        <p className={`${p} mt-3`}>While you play we store your scores, ratings, XP, level, streak, achievements and the recorded inputs of each run (for example which cells you tapped and when). The inputs are used to check that scores are real.</p>

        <h2 className={h}>What is public</h2>
        <p className={p}>If you have an account, your display name, level and scores appear on the leaderboards. Guests do not appear. Choose a display name that does not reveal who you are if you prefer.</p>

        <h2 className={h}>Cookies and local storage</h2>
        <p className={p}>PULSE stores your sign-in session and your settings (volume, personal bests) in your browser. These are needed for the site to work. PULSE does not use advertising or tracking cookies and does not run analytics.</p>

        <h2 className={h}>Who processes your data</h2>
        <p className={p}>Accounts and game data are stored with Google Firebase (Authentication and Cloud Firestore). The site is hosted by Vercel. Google processes your sign-in if you use Google. These providers may process technical data such as your IP address to run and secure the service. PULSE does not sell your data.</p>

        <h2 className={h}>How long it is kept</h2>
        <p className={p}>Your data is kept until you delete your account. Recorded run inputs are kept so that suspicious scores can be reviewed and removed.</p>

        <h2 className={h}>Your choices</h2>
        <p className={p}>In Settings you can download your data and delete your account. Deleting removes your profile, stats, runs and leaderboard entries. You can also contact us at {CONTACT_EMAIL} to ask about your data.</p>

        <h2 className={h}>Children</h2>
        <p className={p}>PULSE is for people aged 13 and over. In some countries the minimum age is higher unless a parent agrees. If you believe a child has created an account, contact us and we will delete it.</p>

        <h2 className={h}>Changes</h2>
        <p className={p}>If this policy changes, the date above changes. Contact: {CONTACT_EMAIL}.</p>
      </article>
      <Footer />
    </main>
  );
}
