'use client';

import { type FormEvent, type ReactNode, useState } from 'react';
import { send } from '../game/client';
import styles from './game.module.css';

export function Login({ needsName, intro, onDone }: { needsName: boolean; intro: ReactNode; onDone: () => Promise<void> }) {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError('');
    setNote('');
    try {
      await work();
    } catch (problem) {
      setError((problem as Error).message);
    }
    setBusy(false);
  }
  const submit = (work: (form: FormData) => Promise<void>) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(() => work(form));
  };
  const alert = error && <p role="alert" className={styles.error}>{error}</p>;

  if (needsName) {
    return (
      <form key="name" className={styles.panel} onSubmit={submit(async (form) => { await send('/api/login/name', { username: form.get('username') }); await onDone(); })}>
        <h2>Choose your username</h2>
        <p>Everyone can see your username, and it’s yours for every show. You’ll still log in with your email.</p>
        <label>Username<input name="username" required minLength={2} maxLength={20} autoComplete="off" autoCapitalize="words" autoFocus /></label>
        {alert}
        <button type="submit" disabled={busy}>{busy ? 'Making your board…' : 'Get my board'}</button>
      </form>
    );
  }

  if (step === 'code') {
    return (
      <form key="code" className={styles.panel} onSubmit={submit(async (form) => { await send('/api/login/verify', { email, code: form.get('code') }); await onDone(); })}>
        <h2>Enter your code</h2>
        <p>We sent a 6-digit code to <strong>{email}</strong>. It can take a minute, and it might land in spam.</p>
        <label>Code<input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} autoFocus /></label>
        {alert}
        {note && <p role="status">{note}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Continue'}</button>
        <div className={styles.links}>
          <button type="button" className={styles.link} disabled={busy} onClick={() => void run(async () => { await send('/api/login/code', { email }); setNote('We sent a new code. Older ones no longer work.'); })}>Send a new code</button>
          <button type="button" className={styles.link} disabled={busy} onClick={() => { setStep('email'); setError(''); setNote(''); }}>Use a different email</button>
        </div>
      </form>
    );
  }

  return (
    <form key="email" className={styles.panel} onSubmit={submit(async (form) => {
      const address = String(form.get('email')).trim().toLowerCase();
      setEmail(address);
      await send('/api/login/code', { email: address });
      setStep('code');
    })}>
      <h2>Play tonight</h2>
      {intro}
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={email} /></label>
      <p className={styles.note}>We’ll send you a code. Your email is only for logging in, and other players never see it.</p>
      {alert}
      <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my code'}</button>
    </form>
  );
}
