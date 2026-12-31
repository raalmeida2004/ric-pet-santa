'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { SalesReport } from '@/lib/billing/sales-report';
import ReviewStars from './review-stars';

type Item = NonNullable<SalesReport['reviews']>[number];

const FAILED = 'Could not save that. Please try again.';

// One review in the sales report, with the owner's buttons.
export default function OwnerReview({ item, date }: { item: Item; date: string | null }) {
  const router = useRouter();
  const [reply, setReply] = React.useState(item.reply ?? '');
  const [isSaving, setIsSaving] = React.useState(false);

  const save = async (body: object, message: string) => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/reviews/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || FAILED);
      toast.success(message);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : FAILED);
    } finally {
      setIsSaving(false);
    }
  };

  const status = item.byOwner
    ? 'Your own review, so it is not shown on the site'
    : !item.mayPublish
      ? 'Private: the customer did not agree to show it'
      : item.approved
        ? '✅ Showing on the site'
        : 'Not showing yet. The customer said you may show it.';

  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <ReviewStars rating={item.rating} />
      <p className="mt-2 whitespace-pre-wrap break-words text-base text-slate-900">{item.comment}</p>
      <p className="mt-2 break-words text-sm text-slate-700">
        {[item.displayName, date, item.gotFreeCredits && 'was given free credits'].filter(Boolean).join(', ')}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-slate-900">{status}</span>
        {item.mayPublish && !item.byOwner && (
          <button
            type="button"
            disabled={isSaving}
            onClick={() =>
              void (item.approved
                ? save({ approved: false }, 'Taken off the site.')
                : save({ approved: true, comment: item.comment }, 'Now showing on the site.'))
            }
            className={`rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-60 ${
              item.approved
                ? 'border-2 border-slate-300 text-slate-800 hover:bg-slate-50'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {item.approved ? 'Take off site' : 'Show on site'}
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save({ reply }, reply.trim() ? 'Reply saved.' : 'Reply removed.');
        }}
        className="mt-4"
      >
        <label className="block text-sm font-bold text-slate-700">
          Your reply
          <textarea
            rows={2}
            maxLength={1000}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            className="mt-1 w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-base font-normal text-slate-900 focus:border-red-500 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={isSaving || reply.trim() === (item.reply ?? '')}
          className="mt-2 rounded-xl border-2 border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
        >
          Save reply
        </button>
      </form>
    </li>
  );
}
