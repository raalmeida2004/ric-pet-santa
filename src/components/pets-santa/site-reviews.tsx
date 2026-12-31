'use client';

import React from 'react';
import ReviewStars from './review-stars';

interface PublicReview {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  reply: string | null;
  gotFreeCredits: boolean;
}

// Customer reviews the owner approved. Shows nothing until there is one.
export default function SiteReviews() {
  const [reviews, setReviews] = React.useState<PublicReview[]>([]);

  React.useEffect(() => {
    void (async () => {
      const res = await fetch('/api/reviews').catch(() => null);
      if (res?.ok) setReviews((await res.json()).reviews);
    })();
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section className="bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl">What pet owners say</h2>
        <ul className="mt-8 flex flex-wrap justify-center gap-5">
          {reviews.map((item) => (
            <li
              key={item.id}
              className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm sm:w-80"
            >
              <ReviewStars rating={item.rating} />
              <p className="mt-3 whitespace-pre-wrap break-words text-base text-slate-900">{item.comment}</p>
              <p className="mt-3 break-words text-sm font-bold text-slate-700">{item.displayName}</p>
              {item.gotFreeCredits && <p className="mt-1 text-sm text-slate-700">Was given free credits</p>}
              {item.reply && (
                <div className="mt-4 rounded-xl bg-red-50 p-4">
                  <p className="text-sm font-bold text-slate-900">Reply from Costume My Pet</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-base text-slate-800">{item.reply}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
