import {
  bigint,
  boolean,
  char,
  date,
  datetime,
  index,
  int,
  json,
  mediumtext,
  mysqlEnum,
  mysqlTable,
  text,
  time,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

export const MOOD_VALUES = [
  "happy",
  "calm",
  "energized",
  "neutral",
  "sad",
  "anxious",
  "angry",
] as const;

export type MoodType = (typeof MOOD_VALUES)[number];

export type ThemePreference = "light" | "dark" | "system";
export type AuthProviderType = "credentials" | "google";
export type OtpPurpose = "verify_email" | "reset_password";
export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "done";
export type FocusStatus = "completed" | "cancelled";
export type HabitType = "water" | "meal" | "sleep" | "exercise" | "custom";
export type WalletTxType = "income" | "expense" | "transfer";

// 1. users
export const users = mysqlTable("users", {
  id: char("id", { length: 36 }).primaryKey(),
  username: varchar("username", { length: 40 }).notNull().unique("users_username_uq"),
  fullName: varchar("full_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique("users_email_uq"),
  avatarUrl: varchar("avatar_url", { length: 500 }),
  timezone: varchar("timezone", { length: 64 }).notNull().default("Asia/Jakarta"),
  theme: mysqlEnum("theme", ["light", "dark", "system"]).notNull().default("light"),
  activePetId: varchar("active_pet_id", { length: 32 }).notNull().default("monster"),
  petNickname: varchar("pet_nickname", { length: 40 }).notNull().default("Kindy"),
  hasSeenIntro: boolean("has_seen_intro").notNull().default(false),
  hasSeenTour: boolean("has_seen_tour").notNull().default(false),
  dailyWaterTarget: int("daily_water_target").notNull().default(8),
  hideNotesPreview: boolean("hide_notes_preview").notNull().default(false),
  hideWalletAmounts: boolean("hide_wallet_amounts").notNull().default(false),
  currentStreak: int("current_streak").notNull().default(0),
  longestStreak: int("longest_streak").notNull().default(0),
  streakBrokenFrom: int("streak_broken_from").notNull().default(0),
  streakFreezeRemaining: int("streak_freeze_remaining").notNull().default(3),
  streakFreezeResetWeek: char("streak_freeze_reset_week", { length: 8 }),
  streakFreezeResetMonth: char("streak_freeze_reset_month", { length: 7 }),
  petLevel: int("pet_level").notNull().default(1),
  petXp: int("pet_xp").notNull().default(0),
  petFoodCount: int("pet_food_count").notNull().default(1),
  petDrinkCount: int("pet_drink_count").notNull().default(1),
  equippedAccessoryHead: varchar("equipped_accessory_head", { length: 32 }),
  equippedAccessoryNeck: varchar("equipped_accessory_neck", { length: 32 }),
  lastActiveLocalDate: date("last_active_local_date", { mode: "string" }),
  createdAt: datetime("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: datetime("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`)
    .$onUpdate(() => new Date()),
});

// 2. auth_accounts
export const authAccounts = mysqlTable(
  "auth_accounts",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: mysqlEnum("provider", ["credentials", "google"]).notNull(),
    providerAccountId: varchar("provider_account_id", { length: 255 }),
    passwordHash: varchar("password_hash", { length: 255 }),
    emailVerifiedAt: datetime("email_verified_at"),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("uq_provider_account").on(
      table.provider,
      table.providerAccountId
    ),
    uniqueIndex("uq_user_provider").on(table.userId, table.provider),
  ]
);

// 3. otp_tokens
export const otpTokens = mysqlTable(
  "otp_tokens",
  {
    id: char("id", { length: 36 }).primaryKey(),
    email: varchar("email", { length: 255 }).notNull(),
    purpose: mysqlEnum("purpose", ["verify_email", "reset_password"]).notNull(),
    codeHash: varchar("code_hash", { length: 255 }).notNull(),
    attempts: int("attempts").notNull().default(0),
    expiresAt: datetime("expires_at").notNull(),
    resendAvailableAt: datetime("resend_available_at").notNull(),
    consumedAt: datetime("consumed_at"),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_otp_email_purpose").on(
      table.email,
      table.purpose,
      table.createdAt
    ),
  ]
);

// 4. sessions
export const sessions = mysqlTable(
  "sessions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: char("token_hash", { length: 64 })
      .notNull()
      .unique("sessions_token_hash_uq"),
    expiresAt: datetime("expires_at").notNull(),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_sessions_user").on(table.userId)]
);

// 5. mood_logs
export const moodLogs = mysqlTable(
  "mood_logs",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mood: mysqlEnum("mood", [
      "happy",
      "calm",
      "energized",
      "neutral",
      "sad",
      "anxious",
      "angry",
    ]).notNull(),
    localDate: date("local_date", { mode: "string" }).notNull(),
    tagsJson: json("tags_json").$type<string[]>(),
    noteShort: varchar("note_short", { length: 200 }),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_mood_user_date").on(
      table.userId,
      table.localDate,
      table.createdAt
    ),
  ]
);

// 6. affirmations
export const affirmations = mysqlTable(
  "affirmations",
  {
    id: char("id", { length: 36 }).primaryKey(),
    triggerKey: varchar("trigger_key", { length: 40 }).notNull(),
    mood: mysqlEnum("mood", [
      "happy",
      "calm",
      "energized",
      "neutral",
      "sad",
      "anxious",
      "angry",
    ]),
    message: varchar("message", { length: 240 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
  },
  (table) => [
    index("idx_affirmations_lookup").on(
      table.triggerKey,
      table.mood,
      table.isActive
    ),
  ]
);

// 7. tasks
export const tasks = mysqlTable(
  "tasks",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).notNull(),
    description: text("description"),
    priority: mysqlEnum("priority", ["low", "medium", "high"])
      .notNull()
      .default("medium"),
    status: mysqlEnum("status", ["todo", "done"]).notNull().default("todo"),
    dueDate: date("due_date", { mode: "string" }),
    dueTime: time("due_time"),
    completedAt: datetime("completed_at"),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: datetime("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_tasks_user_due").on(table.userId, table.status, table.dueDate),
  ]
);

// 8. calendar_events
export const calendarEvents = mysqlTable(
  "calendar_events",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).notNull(),
    description: text("description"),
    localDate: date("local_date", { mode: "string" }).notNull(),
    startAt: datetime("start_at").notNull(),
    endAt: datetime("end_at").notNull(),
    isAllDay: boolean("is_all_day").notNull().default(false),
    reminderMinutesBefore: int("reminder_minutes_before"),
    googleEventId: varchar("google_event_id", { length: 255 }),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: datetime("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_events_user_date").on(table.userId, table.localDate),
  ]
);

// 9. google_calendar_connections
export const googleCalendarConnections = mysqlTable(
  "google_calendar_connections",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .unique("gcal_user_uq")
      .references(() => users.id, { onDelete: "cascade" }),
    googleEmail: varchar("google_email", { length: 255 }).notNull(),
    accessTokenEnc: text("access_token_enc").notNull(),
    refreshTokenEnc: text("refresh_token_enc").notNull(),
    tokenExpiresAt: datetime("token_expires_at").notNull(),
    calendarId: varchar("calendar_id", { length: 255 })
      .notNull()
      .default("primary"),
    syncEnabled: boolean("sync_enabled").notNull().default(true),
    updatedAt: datetime("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date()),
  }
);

// 10. focus_categories
export const focusCategories = mysqlTable(
  "focus_categories",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 }),
    name: varchar("name", { length: 40 }).notNull(),
    iconName: varchar("icon_name", { length: 40 }).notNull().default("Clock"),
    colorToken: varchar("color_token", { length: 32 })
      .notNull()
      .default("brand-pastel"),
  },
  (table) => [index("idx_focus_cat_user").on(table.userId)]
);

// 11. focus_sessions
export const focusSessions = mysqlTable(
  "focus_sessions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: char("category_id", { length: 36 }).references(
      () => focusCategories.id,
      { onDelete: "set null" }
    ),
    taskId: char("task_id", { length: 36 }).references(() => tasks.id, {
      onDelete: "set null",
    }),
    durationMinutes: int("duration_minutes").notNull(),
    breakMinutes: int("break_minutes").notNull().default(5),
    startedAt: datetime("started_at").notNull(),
    endedAt: datetime("ended_at"),
    status: mysqlEnum("status", ["completed", "cancelled"]).notNull(),
    localDate: date("local_date", { mode: "string" }).notNull(),
  },
  (table) => [index("idx_focus_user_date").on(table.userId, table.localDate)]
);

// 12. note_folders
export const noteFolders = mysqlTable(
  "note_folders",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 50 }).notNull(),
    colorToken: varchar("color_token", { length: 32 })
      .notNull()
      .default("brand-pastel"),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_note_folders_user").on(table.userId)]
);

// 13. notes
export const notes = mysqlTable(
  "notes",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    folderId: char("folder_id", { length: 36 }).references(
      () => noteFolders.id,
      { onDelete: "set null" }
    ),
    title: varchar("title", { length: 160 }).notNull(),
    content: mediumtext("content").notNull(),
    isPinned: boolean("is_pinned").notNull().default(false),
    promptUsed: varchar("prompt_used", { length: 240 }),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: datetime("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_notes_user_updated").on(
      table.userId,
      table.isPinned,
      table.updatedAt
    ),
  ]
);

// 14. habits
export const habits = mysqlTable(
  "habits",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: mysqlEnum("type", [
      "water",
      "meal",
      "sleep",
      "exercise",
      "custom",
    ]).notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    targetValue: int("target_value").notNull().default(1),
    unit: varchar("unit", { length: 24 }).notNull().default("kali"),
    reminderTime: time("reminder_time"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_habits_user").on(table.userId, table.isActive)]
);

// 15. habit_logs
export const habitLogs = mysqlTable(
  "habit_logs",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    habitId: char("habit_id", { length: 36 })
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    localDate: date("local_date", { mode: "string" }).notNull(),
    value: int("value").notNull().default(0),
    completedAt: datetime("completed_at"),
    updatedAt: datetime("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("uq_habit_daily").on(
      table.userId,
      table.habitId,
      table.localDate
    ),
  ]
);

// 16. wallet_pockets
export const walletPockets = mysqlTable(
  "wallet_pockets",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    iconName: varchar("icon_name", { length: 40 }).notNull().default("Wallet"),
    colorToken: varchar("color_token", { length: 32 })
      .notNull()
      .default("brand-pastel"),
    targetAmountIdr: bigint("target_amount_idr", { mode: "number" }),
    isDefault: boolean("is_default").notNull().default(false),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_pockets_user").on(table.userId)]
);

// 17. wallet_transactions
export const walletTransactions = mysqlTable(
  "wallet_transactions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: mysqlEnum("type", ["income", "expense", "transfer"]).notNull(),
    amountIdr: bigint("amount_idr", { mode: "number" }).notNull(),
    pocketId: char("pocket_id", { length: 36 })
      .notNull()
      .references(() => walletPockets.id, { onDelete: "restrict" }),
    toPocketId: char("to_pocket_id", { length: 36 }).references(
      () => walletPockets.id,
      { onDelete: "restrict" }
    ),
    category: varchar("category", { length: 50 })
      .notNull()
      .default("Lainnya"),
    note: varchar("note", { length: 200 }),
    localDate: date("local_date", { mode: "string" }).notNull(),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_tx_user_date").on(table.userId, table.localDate),
    index("idx_tx_user_pocket").on(table.userId, table.pocketId),
  ]
);

// 18. notifications
export const notifications = mysqlTable(
  "notifications",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(),
    title: varchar("title", { length: 120 }).notNull(),
    body: varchar("body", { length: 240 }).notNull(),
    actionUrl: varchar("action_url", { length: 200 }),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("idx_notif_user_read").on(
      table.userId,
      table.isRead,
      table.createdAt
    ),
  ]
);

// 19. push_subscriptions
export const pushSubscriptions = mysqlTable(
  "push_subscriptions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: varchar("p256dh", { length: 255 }).notNull(),
    auth: varchar("auth", { length: 255 }).notNull(),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_push_user").on(table.userId)]
);

// 20. faq_feedback (anonymous helpfulness aggregates for Landing FAQ)
export const faqFeedback = mysqlTable("faq_feedback", {
  faqKey: varchar("faq_key", { length: 64 }).primaryKey(),
  helpfulCount: int("helpful_count").notNull().default(0),
  notHelpfulCount: int("not_helpful_count").notNull().default(0),
  updatedAt: datetime("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`)
    .$onUpdate(() => new Date()),
});

// 21. daily_quests (5 daily missions per user per localDate)
export const dailyQuests = mysqlTable(
  "daily_quests",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    localDate: date("local_date", { mode: "string" }).notNull(),
    questKey: varchar("quest_key", { length: 48 }).notNull(),
    title: varchar("title", { length: 120 }).notNull(),
    slotIndex: int("slot_index").notNull(),
    progress: int("progress").notNull().default(0),
    target: int("target").notNull(),
    xpReward: int("xp_reward").notNull(),
    rewardItem: varchar("reward_item", { length: 16 }),
    completedAt: datetime("completed_at"),
    createdAt: datetime("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("uq_user_date_quest").on(
      table.userId,
      table.localDate,
      table.questKey
    ),
    index("idx_daily_quests_user_date").on(table.userId, table.localDate),
  ]
);
