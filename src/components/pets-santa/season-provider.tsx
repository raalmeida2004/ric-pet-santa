'use client';

import React, { createContext, useContext } from 'react';
import { SITE_COPY } from './site-copy';

const SeasonContext = createContext(false);
// Set only where a visitor has picked a theme; otherwise the wording follows the season.
const ChristmasCopyContext = createContext<boolean | null>(null);

// The root layout works out the season on the server and passes it in here.
export function SeasonProvider({
  isChristmas,
  children,
}: {
  isChristmas: boolean;
  children: React.ReactNode;
}) {
  return <SeasonContext.Provider value={isChristmas}>{children}</SeasonContext.Provider>;
}

// Makes the wording and pictures inside it match the chosen theme, not the calendar.
export function ThemeCopyProvider({
  isChristmasTheme,
  children,
}: {
  isChristmasTheme: boolean;
  children: React.ReactNode;
}) {
  return <ChristmasCopyContext.Provider value={isChristmasTheme}>{children}</ChristmasCopyContext.Provider>;
}

// isChristmas: is it the season (so Christmas is offered)? copy: the wording to show.
export function useSeason() {
  const isChristmas = useContext(SeasonContext);
  const showChristmasCopy = useContext(ChristmasCopyContext) ?? isChristmas;
  return { isChristmas, copy: showChristmasCopy ? SITE_COPY.christmas : SITE_COPY.everyday };
}
