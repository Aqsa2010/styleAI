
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
import { z } from 'zod';

// Define a schema for what the AI will return: just the IDs.
const AiInternalOutputSchema = OutfitRecommendationOutputSchema.extend({
    chosenItems: z.array(z.object({
        id: z.string().describe("The unique ID of the chosen clothing item."),
        category: z.string(),
    })).describe("The specific clothing items selected from the wardrobe to form the outfit."),
});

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
    
    // Create a version of the wardrobe with simple IDs for the AI
    const wardrobeWithIds = input.wardrobe.map((item, index) => ({
        ...item,
        id: `item_${index}` // Assign a simple, unique ID
    }));

    const prompt = `You are an expert fashion stylist. Your task is to create the perfect outfit from the user's wardrobe for a specific occasion.

Analyze the user's photo to understand their body type and skin tone. Consider the occasion they need an outfit for and their personal style preferences.

- **User Photo for Analysis**: A photo of the user is provided to analyze their features.
- **Occasion**: {{{occasion}}}
- **User's Stated Style**: {{{userDescription}}}

Here is the user's entire wardrobe, categorized. Each item has a unique ID.
{{#each wardrobe}}
- **Item from {{category}}**: ID: {{id}}
{{/each}}

**Your Task:**

1.  **Select Clothing Items**: Choose a combination of items from the wardrobe to create a complete outfit. This should be one top and one bottom, OR a single dress/ethnic wear item.
2.  **Provide Reasoning**: Write a detailed explanation for your choices. Justify why the selected items are a good fit for the user's body type, skin tone, the occasion, and their style.
3.  **Suggest Accessories**: Recommend specific types of accessories (e.g., "gold hoop earrings," "a thin leather belt") that would complement the outfit.
4.  **Suggest Footwear**: Recommend a type of footwear (e.g., "black ankle boots," "strappy sandals").
5.  **Suggest Makeup**: Describe a makeup look that would be appropriate for the occasion and the outfit (e.g., "a natural look with a bold red lip," "smoky eyes and nude lipstick").

Return your response in the specified JSON format. It is CRITICAL that you return the EXACT ID of the clothing items you chose in the 'chosenItems' array. Do NOT return the dataUri.`;

    const llmResponse = await ai.generate({
      prompt,
      model: 'googleai/gemini-2.5-flash',
      input: {
          ...input,
          wardrobe: wardrobeWithIds // Send the AI the wardrobe with simple IDs
      },
      output: {
        schema: AiInternalOutputSchema, // Expect IDs back from the AI
      },
    });

    const aiOutput = llmResponse.output;
    if (!aiOutput) {
        throw new Error("The AI model failed to return a valid outfit recommendation.");
    }
    
    // Now, map the IDs back to the original data URIs
    const finalChosenItems = aiOutput.chosenItems.map(chosenItem => {
        const originalItem = wardrobeWithIds.find(item => item.id === chosenItem.id);
        if (!originalItem) {
            throw new Error(`AI recommended an item with ID '${chosenItem.id}' which does not exist in the wardrobe.`);
        }
        return {
            category: chosenItem.category,
            dataUri: originalItem.dataUri // Retrieve the original, full data URI
        };
    });

    // Construct the final output with the correct data URIs
    const finalOutput: OutfitRecommendationOutput = {
        ...aiOutput,
        chosenItems: finalChosenItems
    };

    return finalOutput;
  }
);
