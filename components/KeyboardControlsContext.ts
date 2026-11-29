import { createContext, type ComponentType, type ReactNode } from 'react';

// LocalizedModal uses the host supplied by the app without importing its UI.
export const KeyboardModalHost = createContext<ComponentType<{
  active: boolean;
  children: ReactNode;
}> | null>(null);

export const KeyboardControlsInset = createContext(0);
