'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Download, ImageIcon, Lock, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { OUTFITS, BACKGROUNDS, themesFor } from './data';
import { useSeason } from './season-provider';
import { BackgroundOption, Outfit, Theme, ThemeId } from './types';
import { downloadImage } from '@/lib/download';
import { useSession } from '@/lib/auth/client';
import { CREDITS_PER_GENERATION } from '@/lib/billing/config';

const outfitsFor = (theme: Theme) => OUTFITS.filter((item) => item.themeId === theme.id);
const backgroundsFor = (theme: Theme) => BACKGROUNDS.filter((item) => item.themeId === theme.id);

const PROGRESS_MESSAGES = [
  'Looking at your pet…',
  'Picking out the outfit…',
  'Dressing your pet up…',
  'Setting the scene…',
  'Almost done…',
];

// Big, numbered step heading so first-time visitors can follow 1-2-3.
function StepHeading({
  n,
  title,
  hint,
  onDark = false,
}: {
  n: number;
  title: string;
  hint?: string;
  onDark?: boolean;
}) {
  return (
    <div className="mb-3 flex items-start gap-3 text-left">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-base font-extrabold text-white shadow-sm">
        {n}
      </span>
      <div>
        <h3 className={`text-lg font-bold leading-tight ${onDark ? 'text-white' : 'text-slate-900'}`}>{title}</h3>
        {hint && <p className="mt-0.5 text-sm font-medium text-slate-700">{hint}</p>}
      </div>
    </div>
  );
}

export default function PortraitStudio({
  isDarkMode = false,
  onThemeChange,
}: {
  isDarkMode?: boolean;
  onThemeChange?: (themeId: ThemeId) => void;
}) {
  const { data: session, isPending: isSessionPending } = useSession();
  const isLoggedIn = !!session?.user;

  const { isChristmas } = useSeason();
  const themes = themesFor(isChristmas);

  const [selectedTheme, setSelectedTheme] = useState<Theme>(themes[0]);
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit>(outfitsFor(themes[0])[0]);
  const [selectedBackground, setSelectedBackground] = useState<BackgroundOption>(
    backgroundsFor(themes[0])[0],
  );
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  // The outfit in the finished picture; the choices on the left can change after it is made.
  const [generatedOutfit, setGeneratedOutfit] = useState<Outfit>(selectedOutfit);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Outfits and backgrounds belong to a theme, so a new theme starts on its first of each.
  const chooseTheme = (theme: Theme) => {
    if (theme.id === selectedTheme.id) return;
    setSelectedTheme(theme);
    onThemeChange?.(theme.id);
    setSelectedOutfit(outfitsFor(theme)[0]);
    setSelectedBackground(backgroundsFor(theme)[0]);
  };

  const openFilePicker = () => fileInputRef.current?.click();

  // Upload the pet photo to Vercel Blob through our own API route.
  const uploadPetImage = async (file: File) => {
    setUploadError(null);
    setGeneratedImageUrl(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error('Please log in first, then upload your photo.');
      }
      if (!res.ok) throw new Error(data?.error || 'Upload failed. Please try again.');
      setUploadedImage(data.url);
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void uploadPetImage(file);
    e.target.value = ''; // allow choosing the same file again
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isLoggedIn || isGenerating) return;
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) void uploadPetImage(file);
  };

  // Create a Kie.ai generation task, poll until complete, then show the result.
  const handleGenerateClick = async () => {
    if (!isLoggedIn) {
      window.location.href = '/signin';
      return;
    }
    if (!uploadedImage) {
      toast.error('Please upload a photo of your pet first.');
      return;
    }

    setIsGenerating(true);
    setGenerationStep(0);
    setGeneratedImageUrl(null);
    setGeneratedOutfit(selectedOutfit);

    const stepInterval = setInterval(() => {
      setGenerationStep((prev) => Math.min(prev + 1, PROGRESS_MESSAGES.length - 1));
    }, 4000);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalImageUrl: uploadedImage,
          outfitId: selectedOutfit.id,
          backgroundId: selectedBackground.id,
          aspectRatio: '1:1',
          resolution: '1K',
        }),
      });

      if (res.status === 401) {
        toast.error('Please log in to create portraits.');
        window.location.href = '/signin';
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (res.status === 402) {
        toast.error('Not enough credits. Taking you to the credits page…');
        window.location.href = '/pricing';
        return;
      }
      if (!res.ok) throw new Error(data?.error || 'Could not start creating your portrait.');

      const taskId = data.taskId as string;

      const pollUntilDone = async (): Promise<void> => {
        const pollRes = await fetch(`/api/generate/${taskId}`, { cache: 'no-store' });
        const pollData = await pollRes.json();
        if (!pollRes.ok) throw new Error(pollData?.error || 'Could not check on your portrait.');

        if (pollData.status === 'success' && pollData.generatedImageUrl) {
          setGeneratedImageUrl(pollData.generatedImageUrl);
          toast.success('Your portrait is ready!');
          return;
        }
        if (pollData.status === 'fail') {
          throw new Error(pollData.failMsg || 'Something went wrong. Please try again.');
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
        return pollUntilDone();
      };

      await pollUntilDone();
    } catch (err) {
      console.error('Generation failed:', err);
      toast.error(err instanceof Error ? err.message : 'Could not create your portrait.');
    } finally {
      clearInterval(stepInterval);
      setIsGenerating(false);
    }
  };

  const startOver = () => {
    setGeneratedImageUrl(null);
    setUploadedImage(null);
    setUploadError(null);
  };

  const canGenerate = isLoggedIn && !!uploadedImage && !isUploading && !isGenerating;

  return (
    <div id="portrait-creator" className="grid grid-cols-1 items-center gap-10 text-left lg:grid-cols-2 lg:gap-14">
      {/* ---------- Left: headline + outfit choice ---------- */}
      <div>
        <div className="mb-4 inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
          {selectedTheme.emoji} <span>Make your furry friend this season&apos;s star!</span>
        </div>

        <h1
          className={`text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl ${
            isDarkMode ? 'text-white' : 'text-slate-900'
          }`}
        >
          Create a <span className="text-red-600">{selectedTheme.label} Portrait</span> of Your Pet
        </h1>

        <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-700 sm:text-lg">
          Upload a photo, pick an occasion, and dress your pet up — perfect for cards and gifts.
        </p>

        <div className="mt-8">
          <StepHeading n={1} title="Choose a theme" hint="What is the picture for?" onDark={isDarkMode} />
          <div className="flex max-w-xl flex-wrap gap-2">
            {themes.map((theme) => {
              const isSelected = selectedTheme.id === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseTheme(theme)}
                  disabled={isGenerating}
                  className={`rounded-full border-2 px-4 py-2 text-sm font-bold transition-all disabled:opacity-60 ${
                    isSelected
                      ? 'border-red-600 bg-red-600 text-white shadow-md'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {theme.emoji} {theme.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <StepHeading
            n={2}
            title={selectedTheme.outfitTitle ?? 'Choose an outfit'}
            hint={selectedTheme.outfitHint ?? 'Pick what your pet will wear.'}
            onDark={isDarkMode}
          />
          <div className={`grid max-w-xl grid-cols-2 gap-3 ${outfitsFor(selectedTheme).length === 4 ? '' : 'sm:grid-cols-3'}`}>
            {outfitsFor(selectedTheme).map((outfit) => {
              const isSelected = selectedOutfit.id === outfit.id;
              return (
                <button
                  key={outfit.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedOutfit(outfit)}
                  disabled={isGenerating}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 px-2 py-3 text-center transition-all disabled:opacity-60 ${
                    isSelected
                      ? 'border-red-600 bg-red-50 shadow-md'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="mb-1 text-3xl">{outfit.emoji}</span>
                  <span
                    className={`text-xs font-extrabold uppercase tracking-wide ${
                      isSelected ? 'text-red-700' : 'text-slate-900'
                    }`}
                  >
                    {outfit.tagline}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <StepHeading
            n={3}
            title="Choose a background"
            hint="Pick where your pet will be."
            onDark={isDarkMode}
          />
          <div className={`grid max-w-xl grid-cols-2 gap-3 ${backgroundsFor(selectedTheme).length === 4 ? '' : 'sm:grid-cols-3'}`}>
            {backgroundsFor(selectedTheme).map((background) => {
              const isSelected = selectedBackground.id === background.id;
              return (
                <button
                  key={background.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedBackground(background)}
                  disabled={isGenerating}
                  className={`overflow-hidden rounded-xl border-2 text-center transition-all disabled:opacity-60 ${
                    isSelected
                      ? 'border-red-600 bg-red-50 shadow-md'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="flex h-12 items-center justify-center text-2xl"
                    style={{ background: background.style }}
                  >
                    {background.emoji}
                  </span>
                  <span
                    className={`block px-2 py-2 text-xs font-bold ${
                      isSelected ? 'text-red-700' : 'text-slate-900'
                    }`}
                  >
                    {background.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------- Right: upload, generate, result ---------- */}
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-xl sm:p-6">
        {generatedImageUrl ? (
          /* Result */
          <div>
            <h3 className="mb-3 text-lg font-bold text-slate-900">🎉 Your portrait is ready!</h3>
            <img
              src={generatedImageUrl}
              alt={`Your pet's portrait: ${generatedOutfit.name}`}
              className="aspect-square w-full rounded-2xl border border-slate-200 object-cover"
            />
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() =>
                  void downloadImage(generatedImageUrl, `Costume_My_Pet_Portrait_${generatedOutfit.id}.png`)
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold uppercase text-white shadow-md transition hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" /> Download
              </button>
              <button
                type="button"
                onClick={() => setGeneratedImageUrl(null)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-bold uppercase text-slate-800 transition hover:bg-slate-200"
              >
                <RefreshCw className="h-4 w-4" /> Try another look
              </button>
            </div>
            <p className="mt-3 text-center text-sm text-slate-700">
              All your portraits are saved in{' '}
              <Link href="/creations" className="font-semibold text-red-700 underline">
                My creations
              </Link>
              .{' '}
              <button type="button" onClick={startOver} className="font-semibold text-red-700 underline">
                Use a different photo
              </button>
            </p>
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-center text-sm font-semibold text-slate-800">
              ⭐ How did we do?{' '}
              <Link href="/review" className="text-red-700 underline">
                Leave a review
              </Link>
            </p>
          </div>
        ) : (
          <div>
            <StepHeading
              n={4}
              title="Upload your pet's photo"
              hint="A clear photo with your pet in the middle works best."
            />

            {/* Photo box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center"
            >
              {isGenerating ? (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/90 p-6 text-white">
                  <Sparkles className="mb-3 h-8 w-8 animate-spin text-red-400" style={{ animationDuration: '3s' }} />
                  <p className="text-lg font-bold">Creating your portrait…</p>
                  <p className="mt-1 text-sm text-slate-200">{PROGRESS_MESSAGES[generationStep]}</p>
                  <div className="mt-4 h-2 w-56 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full bg-red-500 transition-all duration-700"
                      style={{ width: `${((generationStep + 1) / PROGRESS_MESSAGES.length) * 100}%` }}
                    />
                  </div>
                  <p className="mt-4 text-xs text-slate-300">This takes about a minute. Please keep this page open.</p>
                </div>
              ) : null}

              {isUploading ? (
                <div className="flex flex-col items-center gap-2 text-slate-800">
                  <RefreshCw className="h-8 w-8 animate-spin text-red-500" />
                  <p className="text-base font-semibold">Uploading your photo…</p>
                </div>
              ) : uploadedImage ? (
                <>
                  <img
                    src={uploadedImage}
                    alt="Your pet"
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  {!isGenerating && (
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="absolute bottom-3 right-3 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-slate-900 shadow-md transition hover:bg-white"
                    >
                      Change photo
                    </button>
                  )}
                </>
              ) : isSessionPending ? (
                <RefreshCw className="h-6 w-6 animate-spin text-slate-500" />
              ) : isLoggedIn ? (
                <>
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                    <ImageIcon className="h-8 w-8 text-red-600" />
                  </div>
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="rounded-full bg-red-600 px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-red-700"
                  >
                    Upload pet photo
                  </button>
                  <p className="mt-3 text-sm text-slate-700">or drag a photo here · JPG, PNG, WEBP or GIF · up to 4MB</p>
                </>
              ) : (
                <>
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                    <Lock className="h-7 w-7 text-red-600" />
                  </div>
                  <Link
                    href="/signin"
                    className="rounded-full bg-red-600 px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-red-700"
                  >
                    Log in to upload a photo
                  </Link>
                  <p className="mt-3 text-sm text-slate-700">
                    New here?{' '}
                    <Link href="/signup" className="font-semibold text-red-700 underline">
                      Create a free account
                    </Link>
                  </p>
                </>
              )}
            </div>

            {uploadError && (
              <p className="mt-2 text-sm font-semibold text-red-600">⚠️ {uploadError}</p>
            )}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            <div className="mt-6">
              <StepHeading
                n={5}
                title="Create your portrait"
                hint={`Uses ${CREDITS_PER_GENERATION} credits. You're only charged if it works.`}
              />
              <button
                type="button"
                onClick={() => void handleGenerateClick()}
                disabled={!canGenerate}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-6 py-4 text-base font-extrabold uppercase text-white shadow-md transition-all hover:bg-red-700 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-700 disabled:shadow-none"
              >
                <Sparkles className="h-5 w-5" />
                {isGenerating ? 'Creating…' : `Generate ${selectedTheme.label} Look`}
              </button>
              {!isGenerating && !canGenerate && (
                <p className="mt-2 text-center text-sm text-slate-700">
                  {isLoggedIn ? 'Upload a photo first to turn this button on.' : 'Log in and upload a photo to begin.'}
                </p>
              )}
              <p className="mt-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-600">
                See the FAQ for how we handle your photos
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
