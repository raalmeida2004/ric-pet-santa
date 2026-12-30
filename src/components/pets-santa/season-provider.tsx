'use client';

import React, { createContext, useContext } from 'react';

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

// Is it the season, so the Christmas theme is offered?
export function useIsChristmas() {
  return useContext(SeasonContext);
}
