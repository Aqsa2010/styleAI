
"use server";

import { removeBackgroundFromClothing } from "@/ai/flows/ai-remove-background-from-clothing";
import { applyVirtualStyling, type ApplyVirtualStylingInput } from "@/ai/ai-virtual-styling";

export async function handleBackgroundRemoval(clothingPhotoDataUri: string) {
  try {
    const result = await removeBackgroundFromClothing({ clothingPhotoDataUri });
    return { success: true, data: result };
  } catch (error) {
    console.error("Background removal failed:", error);
    return { success: false, error: "Failed to remove background." };
  }
}

export async function handleVirtualStyling(input: ApplyVirtualStylingInput) {
    try {
        const result = await applyVirtualStyling(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Virtual styling failed:", error);
        return { success: false, error: (error instanceof Error) ? error.message : "Failed to apply virtual styling." };
    }
}
