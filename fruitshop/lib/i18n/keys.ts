import { groupTexts, widgetTexts } from "@/lib/builder/catalog";
import { builderUiTexts } from "@/lib/builder/texts";

export const SOURCE_LANG = "fa";

export const baseTexts = {
  "app.brand": "فروشگاه میوه",

  "common.save": "ذخیره",
  "common.delete": "حذف",
  "common.add": "افزودن",

  "header.title": "پنل مدیریت",
  "header.openMenu": "باز کردن منو",
  "header.themeLight": "تم روز",
  "header.themeDark": "تم شب",
  "header.language": "زبان پنل",
  "header.accountSettings": "تنظیمات حساب",
  "header.logout": "خروج از حساب",

  "footer.text": "پنل مدیریت فروشگاه میوه • نسخه ۰.۱",

  "dashboard.title": "داشبورد",
  "dashboard.welcome": "خوش آمدید",

  "menu.dashboard": "داشبورد",
  "menu.pages": "صفحه‌ها",
  "menu.pages.create": "ایجاد صفحه",
  "menu.pages.all": "همه صفحه‌ها",
  "menu.posts": "پست‌ها",
  "menu.posts.create": "ایجاد پست",
  "menu.posts.all": "همه پست‌ها",
  "menu.categories": "دسته‌بندی‌ها",
  "menu.tags": "تگ‌ها",
  "menu.media": "رسانه",
  "menu.layout": "چیدمان",
  "menu.shop": "فروشگاه",
  "menu.shop.products": "محصولات",
  "menu.shop.categories": "دسته‌بندی محصولات",
  "menu.shop.bulkEdit": "ویرایش دسته‌جمعی",
  "menu.shop.orders": "سفارش‌ها",
  "menu.shop.discounts": "تخفیف‌ها",
  "menu.shop.settings": "تنظیمات فروشگاه",
  "menu.users": "کاربران",
  "menu.users.all": "همه کاربران",
  "menu.users.add": "افزودن کاربر",
  "menu.users.roles": "نقش‌ها و دسترسی‌ها",
  "menu.languages": "زبان‌ها",
  "menu.fonts": "فونت‌ها",
  "menu.settings": "تنظیمات سایت",
  "menu.settings.general": "تنظیمات عمومی",
  "menu.settings.seo": "سئو",
  "menu.settings.menus": "منو",
  "menu.settings.notifications": "اطلاع‌رسانی و ایمیل",
  "menu.settings.backup": "پشتیبان‌گیری",


  "lang.title": "زبان‌ها",
  "lang.intro":
    "زبان‌های سایت را مدیریت کنید و متن‌های پنل ادمین را برای هر زبان ترجمه کنید.",
  "lang.addTitle": "افزودن زبان جدید",
  "lang.code": "کد زبان",
  "lang.codeHint": "مثلاً en یا fa یا ar",
  "lang.name": "نام زبان",
  "lang.direction": "جهت نوشتار",
  "lang.rtl": "راست‌چین",
  "lang.ltr": "چپ‌چین",
  "lang.default": "پیش‌فرض",
  "lang.setDefault": "تنظیم به‌عنوان پیش‌فرض",
  "lang.translate": "ترجمه متن‌ها",
  "lang.translateTitle": "ترجمه متن‌های پنل",
  "lang.translateIntro":
    "معادل هر متن را وارد کنید. فیلد خالی به متن اصلی (فارسی) برمی‌گردد.",
  "lang.sourceText": "متن اصلی",
  "lang.translation": "ترجمه",
  "lang.saved": "ذخیره شد",
  "lang.back": "بازگشت به زبان‌ها",
  "lang.progress": "ترجمه‌شده",
  "lang.err.code": "کد زبان نامعتبر است (فقط حروف کوچک انگلیسی، مثل en)",
  "lang.err.name": "نام زبان را وارد کنید",
  "lang.err.exists": "این زبان قبلاً اضافه شده است",
  "page.new.title": "ایجاد صفحه",
  "page.slug": "آدرس یکتا (Slug)",
  "page.slugHint": "برای همه زبان‌ها یکسان است. فقط حروف، عدد و خط تیره.",
  "page.urlPreview": "آدرس صفحه",
  "page.langSource": "زبان اصلی",
  "page.title": "عنوان",
  "page.excerpt": "توضیح کوتاه",
  "page.content": "محتوا",
  "page.badge.auto": "خودکار",
  "page.badge.manual": "دستی",
  "page.publish": "انتشار",
  "page.status.published": "منتشر شده",
  "page.status.draft": "پیش‌نویس",
  "page.save": "ذخیره صفحه",
  "page.saved": "صفحه ذخیره شد",
  "page.categories": "دسته‌بندی‌ها",
  "page.tags": "تگ‌ها",
  "page.addPlaceholder": "مورد جدید را بنویسید و Enter بزنید",
  "page.noItems": "هنوز موردی وجود ندارد.",
  "page.imageDesktop": "تصویر دسکتاپ (عریض)",
  "page.imageMobile": "تصویر موبایل",
  "page.imageDesktopHint": "پیشنهاد: ۱۹۲۰×۶۴۰ پیکسل",
  "page.imageMobileHint": "پیشنهاد: ۷۵۰×۱۰۰۰ پیکسل",
  "page.imageChoose": "انتخاب تصویر",
  "page.imageChange": "تغییر تصویر",
  "page.imageUploading": "در حال آپلود...",
  "page.imageError":
    "آپلود ناموفق بود (فقط JPG، PNG، WebP، GIF یا AVIF تا ۵ مگابایت)",
  "page.translate.title": "ترجمه خودکار",
  "page.translate.info":
    "متن زبان اصلی به بقیه زبان‌های سایت ترجمه می‌شود. ترجمه‌های دستی هرگز بازنویسی نمی‌شوند.",
  "page.translate.button": "ترجمه خودکار",
  "page.translate.running": "در حال ترجمه...",
  "page.translate.noTargets":
    "زبان دیگری تعریف نشده است. از بخش زبان‌ها یک زبان اضافه کنید.",
  "page.translate.nothing":
    "موردی برای ترجمه نبود: متن اصلی خالی است یا همه ترجمه‌ها دستی‌اند.",
  "page.translate.done": "ترجمه انجام شد. آن را بررسی و صفحه را ذخیره کنید.",
  "page.translate.quota":
    "سهمیه روزانه سرویس ترجمه تمام شد. بخش ترجمه‌شده اعمال شد؛ بقیه را بعداً امتحان کنید.",
  "page.translate.error":
    "ترجمه همه یا بخشی از متن ناموفق بود (ممکن است متن خیلی طولانی باشد یا زبان پشتیبانی نشود).",
  "page.err.slug": "آدرس یکتا نامعتبر است (حروف، عدد و خط تیره، حداکثر ۱۰۰ کاراکتر)",
  "page.err.slugExists": "این آدرس قبلاً استفاده شده است",
  "page.err.title": "عنوان زبان اصلی را وارد کنید",
  "page.err.generic": "ذخیره ناموفق بود، دوباره تلاش کنید",
  "page.customDesign": "طراحی اختصاصی این صفحه",
  "page.err.contentTooLong": "محتوا بیش از حد طولانی است",
  "page.mode.label": "نوع محتوای صفحه",
  "page.mode.standard": "محتوای عادی",
  "page.mode.custom": "طراحی اختصاصی",
  "page.custom.title": "بدنه این صفحه با طراحی اختصاصی ساخته می‌شود",
  "page.custom.info":
    "بدنه این صفحه فقط با طراحی اختصاصی ساخته می‌شود و درج محتوای عادی ممکن نیست. عنوان، توضیح کوتاه، تصاویر، دسته‌بندی و تگ همچنان کار می‌کنند.",
  "page.custom.saveHint":
    "با کلیک روی دکمه، صفحه ابتدا به‌صورت پیش‌نویس ذخیره و سپس طراح باز می‌شود.",
  "page.custom.saving": "در حال ذخیره پیش‌نویس...",
  "page.custom.blockedTitle": "ابتدا محتوای عادی را حذف کنید",
  "page.custom.blockedText":
    "صفحه‌ای که طراحی اختصاصی دارد نمی‌تواند همزمان محتوای عادی داشته باشد. متن‌های ویرایشگر را پاک کنید و دوباره دکمه طراحی اختصاصی را بزنید. زبان‌هایی که محتوا دارند:",
  "page.custom.blockedOk": "متوجه شدم",
  "page.custom.errorTitle": "ذخیره پیش‌نویس انجام نشد",
  "page.err.customHasContent":
    "صفحه با طراحی اختصاصی نمی‌تواند محتوای عادی داشته باشد",
  "page.custom.draftOnly":
    "صفحه‌ای با طراحی اختصاصی تا ذخیره شدن طراحی فقط به‌صورت پیش‌نویس ذخیره می‌شود.",
  "page.custom.confirmTitle": "از محتوای عادی صرف‌نظر می‌کنید؟",
  "page.custom.confirmText":
    "اگر صفحه را با طراحی اختصاصی ذخیره کنید، متن‌هایی که در ویرایشگر نوشته‌اید ذخیره نمی‌شوند.",
  "page.custom.confirmCancel": "انصراف",
  "page.custom.confirmOk": "ادامه با طراحی اختصاصی",
  "page.custom.locked":
    "این صفحه طراحی اختصاصی ذخیره‌شده دارد. برای برگشت به محتوای عادی ابتدا باید طراحی حذف شود."
} as const;

// متن‌های بخش طراحی اختصاصی (المان‌ها و گروه‌ها خودکار از روی کاتالوگ ساخته می‌شوند)
export const defaultTexts = {
  ...baseTexts,
  ...builderUiTexts,
  ...groupTexts,
  ...widgetTexts,
};

export type TextKey = keyof typeof defaultTexts;
