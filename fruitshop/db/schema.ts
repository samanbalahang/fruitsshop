import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";


export const roleEnum = pgEnum("Role", ["USER", "ADMIN"]);

export const users = pgTable("User", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("passwordHash").notNull(),
  role: roleEnum("role").notNull().default("USER"),
  createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
});

export const pageStatusEnum = pgEnum("page_status", ["draft", "published"]);
export const pageModeEnum = pgEnum("page_layout_mode", ["standard", "custom"]);
export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  status: pageStatusEnum("status").notNull().default("draft"),
  sourceLang: text("source_lang").notNull(),
  layoutMode: pageModeEnum("layout_mode").notNull().default("standard"),
  imageDesktop: text("image_desktop"),
  imageMobile: text("image_mobile"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const pageTranslations = pgTable(
  "page_translations",
  {
    pageId: integer("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    lang: text("lang").notNull(),
    title: text("title").notNull().default(""),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull().default(""),
    // فیلدهایی که ترجمه خودکار هستند (بقیه دستی حساب می‌شوند)
    autoFields: jsonb("auto_fields").$type<string[]>().notNull().default([]),
  },
  (t) => [primaryKey({ columns: [t.pageId, t.lang] })]
);

// مشترک بین صفحه‌ها و (در آینده) پست‌ها
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const pageCategories = pgTable(
  "page_categories",
  {
    pageId: integer("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.pageId, t.categoryId] })]
);

export const pageTags = pgTable(
  "page_tags",
  {
    pageId: integer("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.pageId, t.tagId] })]
);

