"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { I18nProvider, useT } from "@/components/admin/I18nProvider";
import { AlertDialog } from "@/components/ui/AlertDialog";
import {
  createContainer,
  type ContainerNode,
  type LayoutPreset,
} from "@/lib/builder/model";
import { BuilderHeader } from "./BuilderHeader";
import { Canvas } from "./Canvas";
import { ElementsPanel } from "./ElementsPanel";

// مقصد دکمه بازگشت. بعد از اتصال طراح به صفحه‌ها، اینجا به فرم همان صفحه برمی‌گردیم
const ADMIN_HOME = "/admin";

// در فاز بعد "settings" هم اضافه می‌شود (تنظیمات المان انتخاب‌شده)
type Panel = "elements";

function BuilderInner({
  lang,
  dir,
  theme,
}: {
  lang: string;
  dir: "rtl" | "ltr";
  theme: "light" | "dark";
}) {
  const t = useT();
  const router = useRouter();

  const [panel, setPanel] = useState<Panel>("elements");
  const [containers, setContainers] = useState<ContainerNode[]>([]);

  // وضعیت آخرین ذخیره. تا وقتی ذخیره به دیتابیس وصل نشده همیشه همان حالت اولیه است
  const [saved] = useState("[]");
  const dirty = useMemo(() => JSON.stringify(containers) !== saved, [containers, saved]);

  const [exitOpen, setExitOpen] = useState(false);

  const addContainer = (preset: LayoutPreset) =>
    setContainers((prev) => [...prev, createContainer(preset)]);
  const removeContainer = (id: string) =>
    setContainers((prev) => prev.filter((c) => c.id !== id));

  const requestExit = () => {
    if (dirty) setExitOpen(true);
    else router.push(ADMIN_HOME);
  };

  // بستن تب یا رفرش با تغییر ذخیره‌نشده: هشدار خود مرورگر
  // (ظاهر این پنجره را مرورگر تعیین می‌کند و قابل استایل نیست)
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  return (
    <div
      dir={dir}
      lang={lang}
      className={`${
        theme === "dark" ? "dark" : ""
      } flex h-dvh overflow-hidden bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-gray-100`}
    >
      <aside className="flex w-80 shrink-0 flex-col border-e border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
       {panel === "elements" && <ElementsPanel onExit={requestExit} />}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <BuilderHeader onShowElements={() => setPanel("elements")} />
        <main className="flex-1 overflow-y-auto p-6">
          <Canvas
            containers={containers}
            onAdd={addContainer}
            onRemove={removeContainer}
          />
        </main>
      </div>

      <AlertDialog
        open={exitOpen}
        icon="warning"
        title={t("builder.exit.title")}
        text={t("builder.exit.text")}
        onClose={() => setExitOpen(false)}
        buttons={[
          // اولین دکمه فوکوس می‌گیرد؛ پس بی‌خطرترین گزینه است
          {
            label: t("builder.exit.stay"),
            variant: "confirm",
            onClick: () => setExitOpen(false),
          },
          // بعداً اینجا دکمه «ذخیره و خروج» هم اضافه می‌شود
          {
            label: t("builder.exit.leave"),
            variant: "danger",
            onClick: () => router.push(ADMIN_HOME),
          },
        ]}
      />
    </div>
  );
}

export function BuilderShell({
  lang,
  dir,
  theme,
  texts,
}: {
  lang: string;
  dir: "rtl" | "ltr";
  theme: "light" | "dark";
  texts: Record<string, string>;
}) {
  return (
    <I18nProvider texts={texts}>
      <BuilderInner lang={lang} dir={dir} theme={theme} />
    </I18nProvider>
  );
}
