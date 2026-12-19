"use client";

import { createContext, useContext } from "react";
import type { TextKey } from "@/lib/i18n/keys";

const I18nContext = createContext<Record<string, string>>({});

export function I18nProvider({
  texts,
  children,
}: {
  texts: Record<string, string>;
  children: React.ReactNode;
}) {
  return <I18nContext.Provider value={texts}>{children}</I18nContext.Provider>;
}

export function useT() {
  const texts = useContext(I18nContext);
  return (key: TextKey) => texts[key] ?? key;
}
