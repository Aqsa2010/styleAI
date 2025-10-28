
"use server";

import { removeBackgroundFromClothing } from "@/ai/flows/ai-remove-background-from-clothing";
import { recommendOutfit, type OutfitRecommendationInput } from "@/ai/ai-occasion-based-outfit-recommendation";

export async function handleBackgroundRemoval(clothingPhotoDataUri: string) {
  try {
    const result = await removeBackgroundFromClothing({ clothingPhotoDataUri });
    return { success: true, data: result };
  } catch (error) {
    console.error("Background removal failed:", error);
    return { success: false, error: "Failed to remove background." };
  }
}

export async function handleVirtualStyling(input: any) { // Input type changed to any to accommodate new structure
    try {
        // The input to recommendOutfit has changed, we are adapting the call here
        const result = await recommendOutfit(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Virtual styling failed:", error);
        return { success: false, error: (error instanceof Error) ? error.message : "Failed to apply virtual styling." };
    }
}
