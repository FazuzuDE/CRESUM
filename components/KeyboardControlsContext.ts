import { createContext, type ReactNode } from 'react';

// LocalizedModal uses the host supplied by the app without importing its UI.
export const KeyboardModalHost = createContext<
  ((props: { active: boolean; children: ReactNode }) => ReactNode) | null
>(null);

export const KeyboardControlsInset = createContext(0);

export const KeyboardFocusLayer = createContext<(() => void) | undefined>(
  undefined,
);
