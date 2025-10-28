"use server";

import { removeBackgroundFromClothing } from "@/ai/flows/ai-remove-background-from-clothing";

export async function handleBackgroundRemoval(clothingPhotoDataUri: string) {
  try {
    const result = await removeBackgroundFromClothing({ clothingPhotoDataUri });
    return { success: true, data: result };
  } catch (error) {
    console.error("Background removal failed:", error);
    return { success: false, error: "Failed to remove background." };
  }
}
