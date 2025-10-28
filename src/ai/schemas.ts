
import {z} from 'genkit';

// Defines the input for the outfit recommendation AI
export const OutfitRecommendationInputSchema = z.object({
  userPhoto: z.string().describe("A data URI of the user's photo to analyze for body type and skin tone."),
  occasion: z.string().describe('The occasion for which an outfit is needed (e.g., wedding, interview, date night).'),
  userDescription: z.string().describe('A description of the user\'s personal style (e.g., "classic," "boho," "minimalist").'),
  wardrobe: z.array(z.object({
      category: z.string(),
      dataUri: z.string(),
  })).describe("An array of all clothing items in the user's wardrobe, categorized."),
});
export type OutfitRecommendationInput = z.infer<typeof OutfitRecommendationInputSchema>;


// Defines the final output that the server action returns to the client
export const OutfitRecommendationOutputSchema = z.object({
    recommendationReasoning: z
        .string()
        .describe('Detailed reasoning for the chosen outfit, explaining how the items complement each other and suit the user and occasion.'),
    chosenItems: z.array(z.object({
        category: z.string(),
        dataUri: z.string().describe("The exact data URI of the chosen clothing item from the wardrobe."),
    })).describe("The specific clothing items selected from the wardrobe to form the outfit."),
    accessoriesSuggestion: z.string().describe("Text-based suggestion for accessories that would match the outfit."),
    footwearSuggestion: z.string().describe("Text-based suggestion for footwear that would complete the look."),
    makeupSuggestion: z.string().describe("Text-based suggestion for makeup that would suit the occasion and outfit."),
});
export type OutfitRecommendationOutput = z.infer<typeof OutfitRecommendationOutputSchema>;
