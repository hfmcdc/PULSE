'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { InstallApp } from '@/components/InstallApp';
import { TopNav } from '@/components/TopNav';
import { btnPrimary, btnSecondary } from '@/components/games/ui';
import { api } from '@/lib/api';
import { signOutUser } from '@/lib/authActions';
import { readNum, readStr, writeStr } from '@/lib/storage';

const NAME_ERRORS: Record<string, string> = {
  name_length: 'Use 3 to 20 characters.',
  name_characters: 'Use letters, numbers, spaces, _ and - only.',
  name_not_allowed: 'That name is not allowed.',
  rate_limited: 'Too many changes. Try again in a minute.',
};

export default function Settings() {
  const { user, ready, configured, getToken } = useAuth();
  const [sfx, setSfx] = useState(80);
  const [muted, setMuted] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSfx(Math.round((readNum('pulse.sfx') ?? 0.8) * 100));
    setMuted(readStr('pulse.muted') === '1');
  }, []);
  useEffect(() => { if (user?.displayName) setName(user.displayName); }, [user]);

  const registered = !!user && !user.isAnonymous;
  const card = 'mb-6 rounded border border-line bg-ink-900 p-6';
  const h = 'mb-1 font-display text-2xl font-bold';

  async function saveName() {
    setBusy(true); setMsg('');
    try { const r = await api<{ displayName: string }>('/api/profile', { token: await getToken(), method: 'PATCH', body: { displayName: name } }); setName(r.displayName); setMsg('Saved.'); }
    catch (e) { setMsg(NAME_ERRORS[(e as Error).message] ?? 'Could not save. Try again.'); }
    finally { setBusy(false); }
  }

  async function exportData() {
    setBusy(true); setMsg('');
    try {
      const data = await api<unknown>('/api/account', { token: await getToken() });
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = 'pulse-data.json'; a.click(); URL.revokeObjectURL(url);
    } catch { setMsg('Could not export your data. Try again.'); } finally { setBusy(false); }
  }

  async function deleteAccount() {
    setBusy(true); setMsg('');
    try {
      await api('/api/account', { token: await getToken(), method: 'DELETE', body: { confirm: 'DELETE' } });
      ['pulse.reflex.best', 'pulse.memory.best', 'pulse.logic.best', 'pulse.speed.best', 'pulse.strategy.best'].forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
      await signOutUser().catch(() => {});
      window.location.href = '/';
    } catch { setMsg('Could not delete the account. Try again, or contact us.'); setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-[1100px] px-4 sm:px-5 pb-16">
      <TopNav />
      <h1 className="mb-8 mt-5 font-display text-3xl sm:mt-10 sm:text-5xl font-bold leading-none">Settings</h1>
      <div className="max-w-[560px]">
        <InstallApp className="mb-6" />
        <section className={card}>
          <h2 className={h}>Sound</h2>
          <label className="mt-4 flex items-center justify-between text-sm text-t2"><span>Sound effects</span>
            <input type="checkbox" checked={!muted} onChange={(e) => { setMuted(!e.target.checked); writeStr('pulse.muted', e.target.checked ? '0' : '1'); }} className="h-5 w-5 accent-[#C6FF3D]" aria-label="Sound effects on" />
          </label>
          <label className="mt-4 block text-sm text-t2">Effects volume: <span className="font-mono text-t1">{sfx}</span>
            <input type="range" min={0} max={100} value={sfx} onChange={(e) => { const v = Number(e.target.value); setSfx(v); writeStr('pulse.sfx', String(v / 100)); }} className="mt-2 w-full accent-[#C6FF3D]" />
          </label>
          <label className="mt-4 block text-sm text-t3">Music volume
            <input type="range" disabled value={0} readOnly className="mt-2 w-full opacity-40" />
          </label>
          <p className="mt-1 text-xs text-t3">Background music is not available yet.</p>
        </section>

        <section className={card}>
          <h2 className={h}>Account</h2>
          {!configured && <p className="mt-2 text-sm text-t2">The server is not connected on this build.</p>}
          {configured && ready && !registered && (
            <p className="mt-2 text-sm text-t2">You are playing as a guest. <Link href="/sign-in" className="text-signal underline">Create an account</Link> to keep your progress and appear on leaderboards.</p>
          )}
          {registered && (
            <>
              <p className="mt-2 text-sm text-t2">Signed in as {user.email ?? user.displayName}.</p>
              <label className="mt-4 block text-sm text-t2">Display name (shown on leaderboards)
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} className="mt-1 h-11 w-full rounded border border-line bg-ink-800 px-3 text-base text-t1" />
              </label>
              <div className="mt-3 flex flex-wrap gap-3">
                <button disabled={busy || name.trim().length < 3} onClick={saveName} className={btnPrimary}>Save name</button>
                <button onClick={() => void signOutUser()} className={btnSecondary}>Sign out</button>
              </div>
            </>
          )}
          {msg && <p role="status" className="mt-3 text-sm text-t2">{msg}</p>}
        </section>

        {configured && ready && user && (
          <section className={card}>
            <h2 className={h}>Your data</h2>
            <p className="mt-2 text-sm text-t2">Download everything stored about you, or delete your account and all of its data. Deleting cannot be undone.</p>
            <button disabled={busy} onClick={exportData} className={`${btnSecondary} mt-4`}>Download my data</button>
            <div className="mt-6 border-t border-line pt-4">
              <label className="block text-sm text-t2">Type DELETE to enable account deletion
                <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-1 h-11 w-full rounded border border-line bg-ink-800 px-3 text-base text-t1" />
              </label>
              <button disabled={busy || confirm !== 'DELETE'} onClick={deleteAccount} className="mt-3 inline-flex h-11 items-center rounded bg-danger px-5 font-semibold text-ink-950 disabled:opacity-40">Delete my account</button>
            </div>
          </section>
        )}
      </div>
      <Footer />
    </main>
  );
}
