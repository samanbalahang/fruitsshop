"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { I18nProvider } from "./I18nProvider";

export function AdminFrame({
  email,
  initialTheme,
  lang,
  dir,
  languages,
  texts,
  children,
}: {
  email: string;
  initialTheme: "light" | "dark";
  lang: string;
  dir: "rtl" | "ltr";
  languages: { code: string; name: string }[];
  texts: Record<string, string>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.cookie = `admin-theme=${next}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <I18nProvider texts={texts}>
      <div
        dir={dir}
        lang={lang}
        className={`${
          theme === "dark" ? "dark" : ""
        } flex min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100`}
      >
        <Sidebar open={open} onClose={() => setOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            email={email}
            theme={theme}
            lang={lang}
            languages={languages}
            onThemeToggle={toggleTheme}
            onMenuClick={() => setOpen(true)}
          />
          <main className="flex-1 p-6">{children}</main>
          <Footer />
        </div>
      </div>
    </I18nProvider>
  );
}