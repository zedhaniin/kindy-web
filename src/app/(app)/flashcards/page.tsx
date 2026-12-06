import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import {
  FlashcardsWorkspace,
  type FlashcardCardItem,
  type FlashcardDeckItem,
} from "@/components/flashcards/FlashcardsWorkspace";
import { db } from "@/db";
import { flashcardDecks, flashcards } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export default async function FlashcardsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [deckRows, cardRows] = await Promise.all([
    db
      .select()
      .from(flashcardDecks)
      .where(eq(flashcardDecks.userId, user.id))
      .orderBy(desc(flashcardDecks.createdAt)),
    db
      .select()
      .from(flashcards)
      .where(eq(flashcards.userId, user.id)),
  ]);

  const initialDecks: FlashcardDeckItem[] = deckRows.map((d) => ({
    id: d.id,
    title: d.title,
    description: d.description,
    color: d.color,
  }));

  const initialCards: FlashcardCardItem[] = cardRows.map((c) => ({
    id: c.id,
    deckId: c.deckId,
    frontText: c.frontText,
    backText: c.backText,
    masteryLevel: c.masteryLevel,
  }));

  return (
    <FlashcardsWorkspace
      initialDecks={initialDecks}
      initialCards={initialCards}
    />
  );
}
