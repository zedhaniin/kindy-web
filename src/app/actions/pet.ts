"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { isPetType, type PetType } from "@/lib/kindy-theme";

export interface UpdateUserPetResult {
  ok: boolean;
  petType?: PetType;
  error?: string;
}

/**
 * Safely updates the authenticated user's selected companion species
 * ('axolotl' | 'froggy' | 'seal') using session.userId.
 */
export async function updateUserPet(
  rawPetType: string
): Promise<UpdateUserPetResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Silakan login dulu untuk memilih wujud pet." };
  }

  if (!isPetType(rawPetType)) {
    return {
      ok: false,
      error: "Pilihan wujud pet hanya boleh axolotl, froggy, atau seal.",
    };
  }

  await db
    .update(users)
    .set({ petType: rawPetType })
    .where(eq(users.id, session.userId));

  revalidatePath("/dashboard");
  revalidatePath("/onboarding");
  revalidatePath("/cards");
  revalidatePath("/diary");

  return { ok: true, petType: rawPetType };
}
