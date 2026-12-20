// فقط داده (بدون React و بدون import از keys.ts)
// برای افزودن المان جدید یک خط به گروه مناسب اضافه کنید: ["شناسه", "برچسب فارسی"]
// شناسه باید در کل کاتالوگ یکتا باشد.

export const catalog = {
  layout: {
    icon: "🧱",
    label: "طرح‌بندی",
    widgets: [
      ["container", "کانتینر"],
      ["grid", "شبکه"],
    ],
  },
  basic: {
    icon: "🔷",
    label: "پایه",
    widgets: [
      ["heading", "تیتر"],
      ["image", "تصویر"],
      ["text-editor", "ویرایشگر متن"],
      ["video", "ویدئو"],
      ["button", "دکمه"],
      ["divider", "جداکننده"],
      ["spacer", "فاصله‌گذار"],
      ["google-map", "نقشه گوگل"],
      ["icon", "آیکن"],
    ],
  },
  pro: {
    icon: "⭐",
    label: "حرفه‌ای",
    widgets: [
      ["loop-grid", "حلقه شبکه‌ای"],
      ["loop-list", "لیست حلقه"],
      ["canvas", "Canvas"],
      ["posts", "پست‌ها"],
      ["portfolio", "نمونه‌کارها"],
      ["gallery", "گالری"],
      ["form", "فرم"],
      ["login", "ورود"],
      ["slides", "اسلایدها"],
      ["site-menus", "منوهای سایت"],
      ["animated-headline", "عنوان انیمیشنی"],
      ["hotspot", "نقطه کانونی"],
      ["price-list", "لیست قیمت"],
      ["price-table", "جدول قیمت"],
      ["flip-box", "چرخش جعبه"],
      ["call-to-action", "فراخوانی برای اقدام"],
      ["carousel-control", "کنترل کاروسل"],
      ["testimonial-carousel", "کاروسل نظرات مشتریان"],
      ["reviews", "نقد و بررسی‌ها"],
      ["toc", "فهرست مطالب"],
      ["countdown", "تایمر معکوس"],
      ["share-buttons", "دکمه‌های اشتراک‌گذاری"],
      ["blockquote", "نقل قول"],
      ["facebook-button", "دکمه فیس‌بوک"],
      ["template", "قالب"],
      ["lottie", "تصویر متحرک"],
      ["code-highlight", "کد هایلایت"],
      ["video-playlist", "پلی‌لیست ویدئو"],
      ["payment-button", "دکمه پرداخت"],
      ["progress-tracker", "ردیاب نوار پیشرفت"],
      ["menu", "منو"],
      ["wheel", "گردونه"],
      ["taxonomy-filter", "فیلتر تکسونومی"],
      ["search", "جستجو"],
      ["aparat", "آپارات"],
    ],
  },
  general: {
    icon: "📦",
    label: "عمومی",
    widgets: [
      ["tabs", "زبانه‌ها"],
      ["accordion", "آکاردئون"],
      ["image-box", "کادر تصویر"],
      ["icon-box", "آیکون جعبه"],
      ["image-carousel", "کاروسل تصویر"],
      ["basic-gallery", "گالری پایه"],
      ["icon-list", "فهرست آیکون"],
      ["counter", "شمارنده"],
      ["progress", "نوار پیشرفت"],
      ["testimonial", "دیدگاه مشتری"],
      ["social-icons", "آیکن‌های اجتماعی"],
      ["alert", "هشدار"],
      ["shortcode", "کد کوتاه"],
      ["html", "HTML"],
      ["menu-anchor", "لنگر منو"],
      ["sidebar", "سایدبار"],
      ["read-more", "بیشتر بخوانید"],
      ["star-rating", "امتیازدهی"],
      ["forms", "فرم‌ها"],
      ["text-path", "مسیر متن"],
    ],
  },
  site: {
    icon: "🌐",
    label: "سایت",
    widgets: [
      ["site-logo", "لوگوی سایت"],
      ["site-title", "عنوان سایت"],
      ["page-title", "عنوان صفحه"],
      ["nav-menus", "منوهای ساخته‌شده"],
      ["sitemap", "نقشه سایت"],
      ["breadcrumb", "مسیر پیمایش"],
      ["site-cart-menu", "منو سبد خرید"],
      ["site-menu", "منو"],
    ],
  },
  single: {
    icon: "📝",
    label: "تکی",
    widgets: [
      ["post-title", "عنوان پست"],
      ["post-excerpt", "چکیده نوشته"],
      ["featured-image", "تصویر ویژه"],
      ["post-toc", "فهرست مطالب"],
      ["author-box", "جعبه نویسنده"],
      ["post-comments", "نظر پست"],
      ["post-navigation", "ناوبری پست"],
      ["post-info", "اطلاعات پست"],
      ["post-progress", "ردیاب نوار پیشرفت"],
    ],
  },
  shop: {
    icon: "🛒",
    label: "فروشگاه",
    widgets: [
      ["products", "محصولات"],
      ["shop-pages", "برگه‌های فروشگاه"],
      ["product-categories", "دسته‌بندی محصولات"],
      ["product-breadcrumb", "مسیر پیمایش محصولات"],
      ["custom-add-to-cart", "افزودن به سبد خرید سفارشی"],
      ["shop-cart-menu", "منو سبد خرید"],
      ["checkout", "تسویه‌حساب"],
      ["cart", "سبد خرید"],
      ["my-account", "حساب کاربری من"],
      ["order-summary", "خلاصه سفارش"],
      ["notices", "اعلان‌ها"],
    ],
  },
  payment: {
    icon: "💳",
    label: "پرداخت",
    widgets: [
      ["payment-form", "فرم پرداخت"],
      ["user-dashboard", "داشبورد کاربران"],
    ],
  },
  special: {
    icon: "✨",
    label: "عناصر خاص",
    widgets: [
      ["special-accordion", "آکاردئون خاص"],
      ["special-menu", "منو خاص"],
      ["special-tabs", "تب‌های خاص"],
      ["albums", "آلبوم‌ها"],
      ["authors-list", "لیست نویسندگان"],
      ["breadcrumbs", "Breadcrumbs"],
      ["shop-hours", "ساعت کار فروشگاه"],
      ["site-feedback", "بازخوردهای سایت"],
      ["buttons", "دکمه‌ها"],
      ["categories", "دسته‌بندی‌ها"],
      ["timer", "تایمر"],
      ["special-counter", "شمارنده"],
      ["coupons", "کوپن‌ها"],
      ["devices", "دستگاه‌ها"],
      ["special-divider", "دیوایدر"],
      ["faq", "سوالات پرتکرار"],
      ["rotating-box", "باکس چرخشی"],
      ["special-headings", "عناوین خاص"],
      ["double-heading", "هدینگ‌های دوتایی"],
      ["image-gallery", "گالری تصاویر"],
      ["photo-slider", "اسلایدر عکس"],
      ["special-google-map", "نقشه گوگل"],
      ["info-box", "باکس اطلاعات"],
      ["login-form", "فرم لاگین"],
      ["ajax-search", "جستجوی آژاکس"],
      ["search-suggest", "پیشنهاد جستجو"],
    ],
  },
  mega: {
    icon: "🗂️",
    label: "مگامنوها",
    widgets: [
      ["mega-alpha", "مگامنو الفا"],
      ["mega-beta", "مگامنوی بتا"],
    ],
  },
} as const;

type Catalog = typeof catalog;
export type GroupId = keyof Catalog;
export type WidgetId = {
  [G in GroupId]: Catalog[G]["widgets"][number][0];
}[GroupId];

type Entry = readonly [string, string];
const loose = catalog as unknown as Record<
  string,
  { icon: string; label: string; widgets: readonly Entry[] }
>;

// فهرست آماده برای نمایش در ساید‌بار
export const groups = Object.entries(loose).map(([id, g]) => ({
  id: id as GroupId,
  icon: g.icon,
  widgets: g.widgets.map(([wid]) => wid as WidgetId),
}));

// متن‌های پیش‌فرض (فارسی) برای سیستم ترجمه
export const groupTexts = Object.fromEntries(
  Object.entries(loose).map(([id, g]) => [`group.${id}`, g.label] as const)
) as { [K in GroupId as `group.${K}`]: string };

export const widgetTexts = Object.fromEntries(
  Object.values(loose).flatMap((g) =>
    g.widgets.map(([id, label]) => [`widget.${id}`, label] as const)
  )
) as { [K in WidgetId as `widget.${K}`]: string };

