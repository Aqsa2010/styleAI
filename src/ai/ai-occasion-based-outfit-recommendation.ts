
'use server';

/**
 * @fileOverview An AI agent that recommends an outfit from the user's wardrobe based on the occasion, user's photo, and style preferences.
 *
 * - recommendOutfit - A function that handles the outfit recommendation process.
 * - OutfitRecommendationInput - The input type for the recommendOutfit function.
 * - OutfitRecommendationOutput - The return type for the recommendOutfit function.
 */

import {ai} from '@/ai/genkit';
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


// Defines the output of the outfit recommendation AI
export const OutfitRecommendationOutputSchema = z.object({
    recommendationReasoning: z
        .string()
        .describe('Detailed reasoning for the chosen outfit, explaining how the items complement each other and suit the user and occasion.'),
    chosenItems: z.array(z.object({
        category: z.string(),
        dataUri: z.string(),
    })).describe("The specific clothing items selected from the wardrobe to form the outfit."),
    accessoriesSuggestion: z.string().describe("Text-based suggestion for accessories that would match the outfit."),
    footwearSuggestion: z.string().describe("Text-based suggestion for footwear that would complete the look."),
    makeupSuggestion: z.string().describe("Text-based suggestion for makeup that would suit the occasion and outfit."),
});
export type OutfitRecommendationOutput = z.infer<typeof OutfitRecommendationOutputSchema>;


// The exported server action that the frontend will call
export async function recommendOutfit(input: OutfitRecommendationInput): Promise<OutfitRecommendationOutput> {
  return recommendOutfitFlow(input);
}


// The main AI flow
const recommendOutfitFlow = ai.defineFlow(
  {
    name: 'recommendOutfitFlow',
    inputSchema: OutfitRecommendationInputSchema,
    outputSchema: OutfitRecommendationOutputSchema,
  },
  async (input) => {
    
    const prompt = `You are an expert fashion stylist. Your task is to create the perfect outfit from the user's wardrobe for a specific occasion.

Analyze the user's photo to understand their body type and skin tone. Consider the occasion they need an outfit for and their personal style preferences.

- **User Photo for Analysis**: {{media url=userPhoto}}
- **Occasion**: {{{occasion}}}
- **User's Stated Style**: {{{userDescription}}}

Here is the user's entire wardrobe, categorized:
{{#each wardrobe}}
- **Item from {{category}}**: {{media url=dataUri}}
{{/each}}

**Your Task:**

1.  **Select Clothing Items**: Choose a combination of items from the wardrobe to create a complete outfit. This should be one top and one bottom, OR a single dress/ethnic wear item.
2.  **Provide Reasoning**: Write a detailed explanation for your choices. Justify why the selected items are a good fit for the user's body type, skin tone, the occasion, and their style.
3.  **Suggest Accessories**: Recommend specific types of accessories (e.g., "gold hoop earrings," "a thin leather belt") that would complement the outfit.
4.  **Suggest Footwear**: Recommend a type of footwear (e.g., "black ankle boots," "strappy sandals").
5.  **Suggest Makeup**: Describe a makeup look that would be appropriate for the occasion and the outfit (e.g., "a natural look with a bold red lip," "smoky eyes and nude lipstick").

Return your response in the specified JSON format. Ensure you return the data URIs of the *exact* clothing items you chose.`;

    const llmResponse = await ai.generate({
      prompt,
      model: 'googleai/gemini-2.5-flash',
      input,
      output: {
        schema: OutfitRecommendationOutputSchema,
      },
    });

    const output = llmResponse.output();
    if (!output) {
        throw new Error("The AI model failed to return a valid outfit recommendation.");
    }
    
    return output;
  }
);
