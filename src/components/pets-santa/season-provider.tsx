'use client';

import React, { createContext, useContext } from 'react';
import { SITE_COPY } from './site-copy';

const SeasonContext = createContext(false);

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

export function useSeason() {
  const isChristmas = useContext(SeasonContext);
  return { isChristmas, copy: isChristmas ? SITE_COPY.christmas : SITE_COPY.everyday };
}
