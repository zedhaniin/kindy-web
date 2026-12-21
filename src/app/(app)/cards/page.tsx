import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  CardsWorkspace,
  type EncouragementCardDto,
  type UserCardUnlockDto,
} from "@/components/cards/CardsWorkspace";
import type { SparkFeedItem } from "@/components/magicui/SparksFeedList";
import { db } from "@/db";
import {
  encouragementCards,
  sparkTransactions,
  userCards,
  users,
} from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { normalizePetType } from "@/lib/kindy-theme";

export default async function CardsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [freshUser, cardsRows, unlocksRows, historyRows] = await Promise.all([
    db
      .select({ sparksBalance: users.sparksBalance })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1),
    db.select().from(encouragementCards).orderBy(encouragementCards.code),
    db.select().from(userCards).where(eq(userCards.userId, user.id)),
    db
      .select()
      .from(sparkTransactions)
      .where(eq(sparkTransactions.userId, user.id))
      .orderBy(desc(sparkTransactions.createdAt))
      .limit(12),
  ]);

  const allCards: EncouragementCardDto[] = cardsRows.map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title,
    message: c.message,
    affirmation: c.affirmation,
    rarity: c.rarity,
    themeColor: c.themeColor,
    iconKey: c.iconKey,
  }));

  const initialUnlocks: UserCardUnlockDto[] = unlocksRows.map((u) => ({
    cardId: u.cardId,
    obtainedVia: u.obtainedVia,
    isPinned: u.isPinned,
    count: u.count,
  }));

  const initialHistory: SparkFeedItem[] = historyRows.map((h) => ({
    id: h.id,
    amount: h.amount,
    description: h.description,
    createdAt: h.createdAt.toISOString(),
  }));

  return (
    <CardsWorkspace
      initialBalance={freshUser[0]?.sparksBalance ?? user.sparksBalance}
      petType={normalizePetType(user.petType)}
      allCards={allCards}
      initialUnlocks={initialUnlocks}
      initialHistory={initialHistory}
    />
  );
}
