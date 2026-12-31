'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export interface AdRow {
  name: string;
  link: string;
  costCents: number;
  visits: number;
  signups: number;
  buyers: number;
  salesCents: number;
}

const FAILED = 'Could not save the ad. Please try again.';
const input =
  'mt-1 w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-red-500 focus:outline-none';

const money = (cents: number) =>
  (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

export default function AdReport({ ads }: { ads: AdRow[] }) {
  const router = useRouter();
  const [name, setName] = React.useState('');
  const [cost, setCost] = React.useState('');
  const [isSaving, setIsSaving] = React.useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Spaces become dashes, because a link can't have spaces in it.
        body: JSON.stringify({ name: name.trim().replace(/\s+/g, '-'), cost: Number(cost || 0) }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || FAILED);
      setName('');
      setCost('');
      toast.success('Saved. Copy its link below into your post.');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : FAILED);
    } finally {
      setIsSaving(false);
    }
  };

  const copy = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Link copied.');
    } catch {
      toast.error('Could not copy. Select the link and copy it by hand.');
    }
  };

  return (
    <>
      <form
        onSubmit={save}
        className="mt-3 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-[2fr_1fr_auto] sm:items-end"
      >
        <label className="text-sm font-bold text-slate-700">
          Name of the ad or post
          <input
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="facebook-greeta"
            className={input}
          />
        </label>
        <label className="text-sm font-bold text-slate-700">
          What it cost ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="0"
            className={input}
          />
        </label>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-red-600 px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-red-700 disabled:opacity-60"
        >
          {isSaving ? 'Saving…' : 'Make a link'}
        </button>
      </form>
      <p className="mt-2 text-sm text-slate-700">To change a cost later, enter the same name with the new total.</p>

      <ul className="mt-4 space-y-3">
        {ads.map((ad) => {
          const result = ad.salesCents - ad.costCents;
          return (
            <li key={ad.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="break-all text-lg font-bold text-slate-900">{ad.name}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="break-all text-sm text-slate-700">{ad.link}</span>
                <button
                  type="button"
                  onClick={() => void copy(ad.link)}
                  className="text-sm font-bold text-red-700 underline"
                >
                  Copy link
                </button>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-6">
                {[
                  ['Visits', ad.visits],
                  ['New accounts', ad.signups],
                  ['Buyers', ad.buyers],
                  ['Sales', money(ad.salesCents)],
                  ['Cost', money(ad.costCents)],
                  ['Sales minus cost', money(result)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-700">{label}</dt>
                    <dd
                      className={`text-xl font-extrabold ${
                        label === 'Sales minus cost' && result < 0 ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </>
  );
}
