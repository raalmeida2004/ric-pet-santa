import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { SalesReport } from '@/lib/billing/sales-report';
import AdReport from './ad-report';
import BrandLogo from './brand-logo';

function money(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(amount / 100);
}

function Card({ label, value, note }: { label: string; value: React.ReactNode; note: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-700">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-600">{note}</p>
    </div>
  );
}

const th = 'px-4 py-3 text-sm font-bold text-slate-700';
const td = 'px-4 py-3 text-base text-slate-900';
const box = 'mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm';
const empty = 'mt-3 rounded-2xl border border-slate-200 bg-white p-6 text-base text-slate-700';

export default function SalesReportView({ report }: { report: SalesReport }) {
  const totals = report.totals.length
    ? report.totals
    : [{ currency: 'usd', sales: 0, amount: 0, recentSales: 0, recentAmount: 0 }];
  const total = (pick: (t: (typeof totals)[number]) => number) => totals.reduce((n, t) => n + pick(t), 0);
  const portraits = report.looks.reduce((n, look) => n + look.portraits, 0);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-18 max-w-5xl items-center justify-between px-6">
          <Link href="/">
            <BrandLogo />
          </Link>
          <Link href="/billing" className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-red-600">
            <ArrowLeft className="h-4 w-4" /> Billing
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-3xl font-extrabold text-slate-900">Sales report</h1>
        <p className="mt-1 text-base text-slate-700">Only you can see this page. Reload it for the latest numbers.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card
            label="Sales, all time"
            value={total((t) => t.sales)}
            note={totals.map((t) => money(t.amount, t.currency)).join(' + ')}
          />
          <Card
            label={`Sales, last ${report.days} days`}
            value={total((t) => t.recentSales)}
            note={totals.map((t) => money(t.recentAmount, t.currency)).join(' + ')}
          />
          <Card label="Paying customers" value={report.buyers} note={`Out of ${report.customers} accounts`} />
          <Card label="Customer portraits" value={portraits} note={`Plus ${report.ownerPortraits} you made yourself`} />
        </div>
        <p className="mt-3 text-sm text-slate-700">
          Before Stripe&apos;s fees. Refunds are not subtracted; check Stripe for those.
          {report.testPayments > 0 && ` Left out: ${report.testPayments} practice payment(s) from Stripe test mode.`}
        </p>

        <h2 className="mt-10 text-xl font-bold text-slate-900">Most popular looks</h2>
        <p className="mt-1 text-base text-slate-700">
          Customers buy credits, then spend them on portraits. This counts the portraits they made, including ones they
          deleted later.
        </p>
        {report.looks.length ? (
          <div className={box}>
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Look</th>
                  <th className={`${th} text-right`}>Portraits</th>
                  <th className={`${th} text-right`}>By paying customers</th>
                </tr>
              </thead>
              <tbody>
                {report.looks.map((look) => (
                  <tr key={look.name} className="border-b border-slate-100 last:border-0">
                    <td className={`${td} font-semibold`}>{look.name}</td>
                    <td className={`${td} text-right`}>{look.portraits}</td>
                    <td className={`${td} text-right`}>{look.byBuyers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={empty}>No customer portraits yet.</p>
        )}

        <h2 className="mt-10 text-xl font-bold text-slate-900">Ads and social posts</h2>
        <p className="mt-1 text-base text-slate-700">
          Make a different link for every post, and always use that link in the post. Then you can see which one works.
        </p>
        {report.ads ? (
          <AdReport ads={report.ads} />
        ) : (
          <p className={empty}>Ads can&apos;t be read. Run npm run shop:setup on your laptop first.</p>
        )}

        {!!report.gifts?.length && (
          <>
            <h2 className="mt-10 text-xl font-bold text-slate-900">Gift codes</h2>
            <p className="mt-1 text-base text-slate-700">Sales are what people bought after using the code.</p>
            <div className={box}>
              <table className="w-full text-left">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className={th}>Code</th>
                    <th className={`${th} text-right`}>Credits each</th>
                    <th className={`${th} text-right`}>People</th>
                    <th className={`${th} text-right`}>Buyers</th>
                    <th className={`${th} text-right`}>Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {report.gifts.map((gift) => (
                    <tr key={gift.code} className="border-b border-slate-100 last:border-0">
                      <td className={`${td} font-semibold`}>{gift.code}</td>
                      <td className={`${td} text-right`}>{gift.credits}</td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        {gift.used}
                        {gift.maxUses !== null && ` of ${gift.maxUses}`}
                      </td>
                      <td className={`${td} text-right`}>{gift.buyers}</td>
                      <td className={`${td} text-right`}>{money(gift.salesCents, 'usd')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <h2 className="mt-10 text-xl font-bold text-slate-900">Latest sales</h2>
        {report.latest.length ? (
          <div className={box}>
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Customer</th>
                  <th className={`${th} text-right`}>Amount</th>
                  <th className={`${th} text-right`}>Credits</th>
                </tr>
              </thead>
              <tbody>
                {report.latest.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-100 last:border-0">
                    <td className={`${td} whitespace-nowrap`}>
                      {sale.createdAt?.toLocaleDateString('en-US', { dateStyle: 'medium' }) ?? '—'}
                    </td>
                    <td className={td}>{sale.name}</td>
                    <td className={`${td} text-right`}>{money(sale.amount, sale.currency)}</td>
                    <td className={`${td} text-right`}>{sale.credits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={empty}>No sales yet. Your first one will show up here.</p>
        )}

        <h2 className="mt-10 text-xl font-bold text-slate-900">Reviews</h2>
        {report.reviews.length ? (
          <ul className="mt-3 space-y-3">
            {report.reviews.map((item) => (
              <li key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-lg" role="img" aria-label={`${item.rating} out of 5 stars`}>
                  {'⭐'.repeat(item.rating)}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-base text-slate-900">{item.comment}</p>
                <p className="mt-2 text-sm text-slate-700">
                  {item.displayName}
                  {item.updatedAt && `, ${item.updatedAt.toLocaleDateString('en-US', { dateStyle: 'medium' })}`}
                  {' · '}
                  {item.mayPublish ? 'You may show this publicly' : 'Private: do not show this publicly'}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={empty}>No reviews yet.</p>
        )}

        <h2 className="mt-10 text-xl font-bold text-slate-900">New theme email list</h2>
        {report.newsEmails === null ? (
          <p className={empty}>The list can&apos;t be read. Run npm run shop:setup on your laptop first.</p>
        ) : report.newsEmails.length ? (
          <>
            <p className="mt-1 text-base text-slate-700">
              {report.newsEmails.length} signed up. Only email them about new themes, and never put everyone&apos;s
              address in the To line.
            </p>
            <p className={`${empty} max-h-64 overflow-y-auto whitespace-pre-line break-all`}>
              {report.newsEmails.join('\n')}
            </p>
          </>
        ) : (
          <p className={empty}>Nobody has signed up yet.</p>
        )}
      </div>
    </main>
  );
}
