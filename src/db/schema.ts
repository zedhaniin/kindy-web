import {
  boolean,
  index,
  int,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import type { PetType } from "@/lib/kindy-theme";

export type MoodType =
  | "happy"
  | "calm"
  | "tired"
  | "sad"
  | "anxious"
  | "angry";

export type PaperTheme = "clean" | "lined" | "handwriting";

export type AccentColor = "purple" | "sunny" | "mint" | "pink" | "sky" | "lilac";

export type CardRarity =
  | "daily_hug"
  | "warm_whisper"
  | "sunny_spark"
  | "golden_hug";

export type SparkSource =
  | "daily_login"
  | "diary"
  | "reminder_done"
  | "flashcard_session"
  | "idea_dump"
  | "wellness"
  | "pet_feed"
  | "gacha_pull"
  | "gacha_duplicate_bonus";

export const users = mysqlTable(
  "users",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    email: varchar("email", { length: 191 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    isVerified: boolean("is_verified").notNull().default(false),
    avatarColor: varchar("avatar_color", { length: 24 })
      .$type<AccentColor>()
      .notNull()
      .default("purple"),
    sparksBalance: int("sparks_balance").notNull().default(0),
    currentStreak: int("current_streak").notNull().default(0),
    longestStreak: int("longest_streak").notNull().default(0),
    petName: varchar("pet_name", { length: 48 }).notNull().default("Mochi"),
    petType: varchar("pet_type", { length: 16 })
      .$type<PetType>()
      .notNull()
      .default("axolotl"),
    petXp: int("pet_xp").notNull().default(0),
    petLastFedAt: timestamp("pet_last_fed_at"),
    lastDailyLoginDate: varchar("last_daily_login_date", { length: 10 }),
    lastDiaryRewardDate: varchar("last_diary_reward_date", { length: 10 }),
    hasCompletedOnboarding: boolean("has_completed_onboarding")
      .notNull()
      .default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => [uniqueIndex("users_email_uq").on(table.email)]
);

export const otpCodes = mysqlTable(
  "otp_codes",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 191 }).notNull(),
    codeHash: varchar("code_hash", { length: 255 }).notNull(),
    purpose: varchar("purpose", { length: 32 })
      .$type<"verify_email" | "reset_password" | "login_otp">()
      .notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    consumedAt: timestamp("consumed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("otp_email_purpose_idx").on(table.email, table.purpose),
    index("otp_user_idx").on(table.userId),
  ]
);

export const moodCheckins = mysqlTable(
  "mood_checkins",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mood: varchar("mood", { length: 24 }).$type<MoodType>().notNull(),
    note: varchar("note", { length: 280 }),
    checkinDate: varchar("checkin_date", { length: 10 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("mood_user_date_uq").on(table.userId, table.checkinDate),
  ]
);

export const diaryFolders = mysqlTable(
  "diary_folders",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    color: varchar("color", { length: 24 })
      .$type<AccentColor>()
      .notNull()
      .default("pink"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("diary_folders_user_idx").on(table.userId)]
);

export const diaries = mysqlTable(
  "diaries",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    folderId: varchar("folder_id", { length: 36 }).references(
      () => diaryFolders.id,
      { onDelete: "set null" }
    ),
    title: varchar("title", { length: 180 }).notNull(),
    content: text("content").notNull(),
    moodTag: varchar("mood_tag", { length: 24 }).$type<MoodType>().notNull().default("calm"),
    paperTheme: varchar("paper_theme", { length: 24 })
      .$type<PaperTheme>()
      .notNull()
      .default("clean"),
    isArchived: boolean("is_archived").notNull().default(false),
    archivedAt: timestamp("archived_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => [
    index("diaries_user_archived_idx").on(table.userId, table.isArchived),
  ]
);

export const ideas = mysqlTable(
  "ideas",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    folderId: varchar("folder_id", { length: 36 }).references(
      () => folders.id,
      { onDelete: "set null" }
    ),
    content: text("content").notNull(),
    category: varchar("category", { length: 32 })
      .$type<"ide" | "random" | "belajar" | "self_care">()
      .notNull()
      .default("ide"),
    color: varchar("color", { length: 24 })
      .$type<AccentColor>()
      .notNull()
      .default("sunny"),
    isPinned: boolean("is_pinned").notNull().default(false),
    isArchived: boolean("is_archived").notNull().default(false),
    archivedAt: timestamp("archived_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => [
    index("ideas_user_archived_idx").on(table.userId, table.isArchived),
  ]
);

export const encouragementCards = mysqlTable(
  "encouragement_cards",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    code: varchar("code", { length: 48 }).notNull(),
    title: varchar("title", { length: 120 }).notNull(),
    message: text("message").notNull(),
    affirmation: varchar("affirmation", { length: 200 }).notNull(),
    rarity: varchar("rarity", { length: 24 }).$type<CardRarity>().notNull(),
    themeColor: varchar("theme_color", { length: 24 })
      .$type<AccentColor>()
      .notNull(),
    iconKey: varchar("icon_key", { length: 40 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("cards_code_uq").on(table.code)]
);

export const userCards = mysqlTable(
  "user_cards",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cardId: varchar("card_id", { length: 36 })
      .notNull()
      .references(() => encouragementCards.id, { onDelete: "cascade" }),
    obtainedVia: varchar("obtained_via", { length: 16 })
      .$type<"daily" | "gacha">()
      .notNull(),
    isPinned: boolean("is_pinned").notNull().default(false),
    count: int("count").notNull().default(1),
    firstObtainedAt: timestamp("first_obtained_at").notNull().defaultNow(),
    lastObtainedAt: timestamp("last_obtained_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("user_cards_uq").on(table.userId, table.cardId)]
);

export const sparkTransactions = mysqlTable(
  "spark_transactions",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: int("amount").notNull(),
    source: varchar("source", { length: 32 }).$type<SparkSource>().notNull(),
    description: varchar("description", { length: 180 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("sparks_user_created_idx").on(table.userId, table.createdAt)]
);

export const reminders = mysqlTable(
  "reminders",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).notNull(),
    description: varchar("description", { length: 280 }),
    dueAt: timestamp("due_at").notNull(),
    category: varchar("category", { length: 24 })
      .$type<"self_care" | "belajar" | "kegiatan" | "lainnya">()
      .notNull()
      .default("kegiatan"),
    notifyEnabled: boolean("notify_enabled").notNull().default(true),
    isDone: boolean("is_done").notNull().default(false),
    completedAt: timestamp("completed_at"),
    isArchived: boolean("is_archived").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("reminders_user_due_idx").on(table.userId, table.dueAt),
    index("reminders_user_archived_idx").on(table.userId, table.isArchived),
  ]
);

export const flashcardDecks = mysqlTable(
  "flashcard_decks",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 140 }).notNull(),
    description: varchar("description", { length: 280 }),
    color: varchar("color", { length: 24 })
      .$type<AccentColor>()
      .notNull()
      .default("sky"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => [index("decks_user_idx").on(table.userId)]
);

export const flashcards = mysqlTable(
  "flashcards",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    deckId: varchar("deck_id", { length: 36 })
      .notNull()
      .references(() => flashcardDecks.id, { onDelete: "cascade" }),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    frontText: text("front_text").notNull(),
    backText: text("back_text").notNull(),
    masteryLevel: int("mastery_level").notNull().default(0),
    lastReviewedAt: timestamp("last_reviewed_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("flashcards_deck_idx").on(table.deckId),
    index("flashcards_user_idx").on(table.userId),
  ]
);

export const folders = mysqlTable(
  "folders",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: varchar("parent_id", { length: 36 }),
    name: varchar("name", { length: 120 }).notNull(),
    color: varchar("color", { length: 24 })
      .$type<AccentColor>()
      .notNull()
      .default("sunny"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("folders_user_parent_idx").on(table.userId, table.parentId)]
);

export const documents = mysqlTable(
  "documents",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    folderId: varchar("folder_id", { length: 36 }).references(
      () => folders.id,
      { onDelete: "set null" }
    ),
    name: varchar("name", { length: 180 }).notNull(),
    fileType: varchar("file_type", { length: 16 })
      .$type<"pdf" | "image">()
      .notNull(),
    cloudinaryPublicId: varchar("cloudinary_public_id", { length: 255 }).notNull(),
    cloudinaryUrl: text("cloudinary_url").notNull(),
    resourceType: varchar("resource_type", { length: 16 })
      .$type<"image" | "raw">()
      .notNull(),
    format: varchar("format", { length: 16 }).notNull(),
    bytes: int("bytes").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("documents_user_folder_idx").on(table.userId, table.folderId)]
);

export const wellnessLogs = mysqlTable(
  "wellness_logs",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    logDate: varchar("log_date", { length: 10 }).notNull(),
    waterMl: int("water_ml").notNull().default(0),
    waterGoalMl: int("water_goal_ml").notNull().default(2000),
    mealsJson: text("meals_json").notNull(),
    workoutsJson: text("workouts_json").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => [
    uniqueIndex("wellness_user_date_uq").on(table.userId, table.logDate),
  ]
);
