import { BACKGROUNDS, OUTFITS } from './data';
import { Theme } from './types';

// A real portrait made with this app, then one card per theme.
// Only show pictures this app made, with the owner's OK.
export default function ThemeShowcase({ themes }: { themes: Theme[] }) {
  return (
    <>
      <figure className="mx-auto mb-12 max-w-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/greeta-distinguished-lady.jpg"
          alt="Framed oil painting of Greeta, a small gray dog, in a blue velvet gown, pearls and a feathered hat"
          width={1024}
          height={1024}
          className="h-auto w-full rounded-lg shadow-2xl"
        />
        <figcaption className="mt-4 text-base font-semibold text-slate-700">
          Greeta as a Distinguished Lady, made with Costume My Pet
        </figcaption>
      </figure>
      <div className={`mx-auto grid max-w-5xl grid-cols-2 gap-4 ${themes.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-3'}`}>
        {themes.map((theme) => (
          <div key={theme.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div
              className="flex h-32 items-center justify-center text-6xl"
              style={{ background: BACKGROUNDS.find((item) => item.themeId === theme.id)?.style }}
            >
              {theme.emoji}
            </div>
            <div className="p-4">
              <h3 className="text-base font-bold text-slate-900">{theme.name}</h3>
              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700">
                {OUTFITS.filter((item) => item.themeId === theme.id)
                  .map((item) => item.name)
                  .join(', ')}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
