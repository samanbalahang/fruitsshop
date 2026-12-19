"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { menu } from "./menu";
import { useT } from "./I18nProvider";

const activeCls =
  "bg-green-100 font-bold text-green-800 dark:bg-green-900/40 dark:text-green-300";
const hoverCls = "hover:bg-gray-100 dark:hover:bg-gray-800";
const labelCls = "text-gray-400 dark:text-gray-500";

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useT();
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (key: string) => {
    console.log("Menu clicked:", key);

    setExpanded((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      console.log("Expanded:", next);
      return next;
    });
  };

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 start-0 z-40 w-64 overflow-y-auto border-e border-gray-200 bg-white p-3 transition-transform md:static dark:border-gray-700 dark:bg-gray-900 ${open ? "" : "max-md:ltr:-translate-x-full max-md:rtl:translate-x-full"
          }`}
      >
        <div className="mb-4 px-2 py-2 text-lg font-bold">
          🍎 {t("app.brand")}
        </div>

        <nav className="space-y-1">
          {menu.map((item) => {
            const hasChildren = !!item.children?.length;
            const isOpen = !!expanded[item.key];

            if (item.href) {
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-2 rounded px-3 py-2 text-sm ${isActive(item.href) ? activeCls : hoverCls
                    }`}
                >
                  <span>{item.icon}</span>
                  {t(item.key)}
                </Link>
              );
            }

            if (!hasChildren) {
              return (
                <div
                  key={item.key}
                  className={`flex items-center gap-2 rounded px-3 py-2 text-sm ${labelCls}`}
                >
                  <span>{item.icon}</span>
                  {t(item.key)}
                </div>
              );
            }

            return (
              <div key={item.key}>
                <button
                  type="button"
                  onClick={() => toggle(item.key)}
                  className={`flex w-full items-center gap-2 rounded px-3 py-2 text-sm ${hoverCls}`}
                >
                  <span>{item.icon}</span>
                  <span className="flex-1 text-start">{t(item.key)}</span>
                  <span className={`text-xs ${labelCls}`}>
                    {isOpen ? "▲" : "▼"}
                  </span>
                </button>

                {isOpen && (
                  <ul className="ms-6 mt-1 space-y-1 border-s border-gray-200 ps-3 dark:border-gray-700">
                    {item.children!.map((child) =>
                      child.href ? (
                        <li key={child.key}>
                          <Link
                            href={child.href}
                            onClick={onClose}
                            className={`block rounded px-2 py-1 text-sm ${isActive(child.href) ? activeCls : hoverCls
                              }`}
                          >
                            {t(child.key)}
                          </Link>
                        </li>
                      ) : (
                        <li
                          key={child.key}
                          className={`px-2 py-1 text-sm ${labelCls}`}
                        >
                          {t(child.key)}
                        </li>
                      )
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}