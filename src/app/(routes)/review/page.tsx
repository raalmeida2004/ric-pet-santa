'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Star } from 'lucide-react';
import { toast } from 'sonner';
import BrandLogo from '@/components/pets-santa/brand-logo';

const FAILED = 'Could not save your review. Please try again.';

export default function ReviewPage() {
  const [rating, setRating] = React.useState(0);
  const [comment, setComment] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [mayPublish, setMayPublish] = React.useState(false);
  const [reply, setReply] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDone, setIsDone] = React.useState(false);

  // Fill in the form when this person has already left a review.
  React.useEffect(() => {
    void (async () => {
      const res = await fetch('/api/review', { cache: 'no-store' }).catch(() => null);
      const mine = res?.ok ? (await res.json()).review : null;
      if (!mine) return;
      setRating(mine.rating);
      setComment(mine.comment);
      setDisplayName(mine.displayName);
      setMayPublish(mine.mayPublish);
      setReply(mine.reply);
    })();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) {
      toast.error('Please pick a star rating.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment, displayName, mayPublish }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || FAILED);
      setIsDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : FAILED);
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    'mt-2 w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-red-500 focus:outline-none';

  return (
    <main className="min-h-screen bg-slate-50/50 text-slate-800">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex h-18 max-w-2xl items-center justify-between px-6">
          <Link href="/" className="group flex items-center gap-2">
            <BrandLogo />
          </Link>
          <Link href="/creations" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-red-600">
            <ArrowLeft className="h-4 w-4" /> My creations
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-6 py-12">
        {isDone ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <h1 className="text-3xl font-extrabold text-slate-900">Thank you! 🐾</h1>
            <p className="mt-3 text-base text-slate-700">Your review has been saved.</p>
            <Link href="/" className="mt-6 inline-block rounded-full bg-red-600 px-6 py-3 text-base font-bold text-white hover:bg-red-700">
              Make another portrait
            </Link>
          </div>
        ) : (
          <form onSubmit={save} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">How did we do?</h1>
              <p className="mt-2 text-base text-slate-700">
                Good or bad, please be honest. It helps us make better portraits.
              </p>
            </div>

            {reply && (
              <div className="rounded-xl bg-red-50 p-4">
                <p className="text-base font-bold text-slate-900">Reply from Costume My Pet</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-base text-slate-800">{reply}</p>
              </div>
            )}

            <fieldset>
              <legend className="text-base font-bold text-slate-900">Your rating</legend>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer rounded-lg p-1 focus-within:ring-2 focus-within:ring-red-500">
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      checked={rating === n}
                      onChange={() => setRating(n)}
                      className="sr-only"
                    />
                    <span className="sr-only">{n === 1 ? '1 star' : `${n} stars`}</span>
                    <Star
                      aria-hidden
                      className={`h-10 w-10 ${n <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`}
                    />
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block text-base font-bold text-slate-900">
              Your review
              <textarea
                required
                maxLength={1000}
                rows={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className={`${inputClass} font-normal`}
              />
            </label>

            <label className="block text-base font-bold text-slate-900">
              Name to show
              <input
                required
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="A first name is fine"
                className={`${inputClass} font-normal`}
              />
            </label>

            <label className="flex items-start gap-3 text-base text-slate-800">
              <input
                type="checkbox"
                checked={mayPublish}
                onChange={(e) => setMayPublish(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-red-600"
              />
              You may show my review and this name on the website and in posts. (Optional)
            </label>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-2xl bg-red-600 px-6 py-4 text-base font-bold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : 'Send my review'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
