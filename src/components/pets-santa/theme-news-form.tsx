'use client';

import React from 'react';

const FAILED = 'Could not sign you up. Please try again later.';

export default function ThemeNewsForm() {
  const [email, setEmail] = React.useState('');
  const [website, setWebsite] = React.useState('');
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDone, setIsDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/theme-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || FAILED);
      setIsDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : FAILED);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="bg-red-50 px-6 py-14 text-center">
      <div className="mx-auto max-w-xl">
        <h2 className="text-2xl font-extrabold text-slate-900">Be the first to see new themes</h2>
        {isDone ? (
          <p role="status" className="mt-4 text-base font-semibold text-slate-800">
            🐾 You&apos;re on the list! We&apos;ll email you when a new theme comes out.
          </p>
        ) : (
          <>
            <p className="mt-2 text-base text-slate-700">Leave your email and we&apos;ll tell you when one comes out.</p>
            <form onSubmit={save} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-label="Email address"
                placeholder="you@example.com"
                className="w-full flex-1 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-red-500 focus:outline-none"
              />
              {/* Hidden from people; catches spam programs. */}
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-red-600 px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-red-700 disabled:opacity-60"
              >
                {isSaving ? 'Saving…' : 'Tell me first'}
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-3 text-base font-semibold text-red-700">
                {error}
              </p>
            )}
            <p className="mt-3 text-sm text-slate-700">Only news about new themes. You can ask us to stop at any time.</p>
          </>
        )}
      </div>
    </section>
  );
}
