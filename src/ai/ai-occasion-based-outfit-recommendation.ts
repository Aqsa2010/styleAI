
'use server';

/**
 * @fileOverview An AI agent that recommends an outfit from the user's wardrobe based on the occasion.
 *
 * - recommendOutfit - A function that handles the outfit recommendation process.
 */

import {ai} from '@/ai/genkit';
import {
    OutfitRecommendationInput,
    OutfitRecommendationInputSchema,
    OutfitRecommendationOutput,
    OutfitRecommendationOutputSchema,
} from './schemas';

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

- **User Photo for Analysis**: The user's photo is provided in the input. Use it to analyze their features.
- **Occasion**: {{{occasion}}}
- **User's Stated Style**: {{{userDescription}}}

Here is the user's entire wardrobe, categorized:
{{#each wardrobe}}
- **Item from {{category}}**: An image of this item is provided in the input.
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
      input: {
        ...input,
        userPhoto: {url: input.userPhoto},
        wardrobe: input.wardrobe.map(item => ({
            category: item.category,
            dataUri: {url: item.dataUri},
        }))
      },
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
