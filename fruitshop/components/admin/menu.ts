import type { TextKey } from "@/lib/i18n/keys";

export type MenuChild = { key: TextKey; href?: string };

export type MenuItem = {
  key: TextKey;
  icon: string;
  href?: string;
  children?: MenuChild[];
};

export const menu: MenuItem[] = [
  { key: "menu.dashboard", icon: "🏠", href: "/admin" },
  {
    key: "menu.pages",
    icon: "📄",
    children: [
      { key: "menu.pages.create", href: "/admin/pages/new" },
      { key: "menu.pages.all" },
      { key: "menu.categories" },
      { key: "menu.tags" },
    ],
  },
  {
    key: "menu.posts",
    icon: "📝",
    children: [
      { key: "menu.posts.create" },
      { key: "menu.posts.all" },
      { key: "menu.categories" },
      { key: "menu.tags" },
    ],
  },
  { key: "menu.media", icon: "🖼️" },
  { key: "menu.layout", icon: "🧩" },
  {
    key: "menu.shop",
    icon: "🛒",
    children: [
      { key: "menu.shop.products" },
      { key: "menu.shop.bulkEdit" },
      { key: "menu.shop.categories" },
      { key: "menu.shop.orders" },
      { key: "menu.shop.discounts" },
      { key: "menu.shop.settings" },
    ],
  },
  {
    key: "menu.users",
    icon: "👥",
    children: [
      { key: "menu.users.all" },
      { key: "menu.users.add" },
      { key: "menu.users.roles" },
    ],
  },
  { key: "menu.languages", icon: "🌐", href: "/admin/languages" },
  { key: "menu.fonts", icon: "🔤" },
  {
    key: "menu.settings",
    icon: "⚙️",
    children: [
      { key: "menu.settings.general" },
      { key: "menu.settings.menus" },
      { key: "menu.settings.seo" },
      { key: "menu.settings.notifications" },
      { key: "menu.settings.backup" },
    ],
  },
];