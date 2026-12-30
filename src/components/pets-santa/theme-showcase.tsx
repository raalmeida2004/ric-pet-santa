import { BACKGROUNDS, OUTFITS } from './data';
import { Theme } from './types';

// One card per theme. Swap in real portraits made with this app once there are some.
export default function ThemeShowcase({ themes }: { themes: Theme[] }) {
  return (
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
  );
}
