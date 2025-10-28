
"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppState {
  fullBodyPhotoDataUri: string | null;
  handPhotoDataUri: string | null;
  occasion: string;
}

interface AppStateContextType {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [appState, setAppState] = useState<AppState>({
    fullBodyPhotoDataUri: null,
    handPhotoDataUri: null,
    occasion: '',
  });

  return (
    <AppStateContext.Provider value={{ appState, setAppState }}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
