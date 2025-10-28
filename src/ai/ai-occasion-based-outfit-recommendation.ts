'use server';

/**
 * @fileOverview An AI agent that recommends outfit combinations based on the occasion specified by the user.
 *
 * - recommendOutfit - A function that handles the outfit recommendation process.
 * - OutfitRecommendationInput - The input type for the recommendOutfit function.
 * - OutfitRecommendationOutput - The return type for the recommendOutfit function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OutfitRecommendationInputSchema = z.object({
  occasion: z.string().describe('The occasion for which an outfit is needed (e.g., wedding, interview, date night).'),
  userDescription: z.string().describe('A description of the users style'),
  tops: z.array(z.string()).describe('Data URIs of tops in the users wardrobe'),
  bottoms: z.array(z.string()).describe('Data URIs of bottoms in the users wardrobe'),
  dresses: z.array(z.string()).describe('Data URIs of dresses in the users wardrobe'),
  ethnicWear: z.array(z.string()).describe('Data URIs of ethnic wear in the users wardrobe'),
  partyWear: z.array(z.string()).describe('Data URIs of party wear in the users wardrobe'),
  casual: z.array(z.string()).describe('Data URIs of casual wear in the users wardrobe'),
  formal: z.array(z.string()).describe('Data URIs of formal wear in the users wardrobe'),
  winter: z.array(z.string()).describe('Data URIs of winter wear in the users wardrobe'),
  footwear: z.array(z.string()).describe('Data URIs of footwear in the users wardrobe'),
  accessories: z.array(z.string()).describe('Data URIs of accessories in the users wardrobe'),
});
export type OutfitRecommendationInput = z.infer<typeof OutfitRecommendationInputSchema>;

const OutfitRecommendationOutputSchema = z.object({
  outfitCombinations: z.array(
    z.object({
      top: z.string().describe('Data URI of the recommended top.'),
      bottom: z.string().describe('Data URI of the recommended bottom.'),
      dress: z.string().describe('Data URI of the recommended dress.'),
      ethnicWear: z.string().describe('Data URI of the recommended ethnic wear.'),
      partyWear: z.string().describe('Data URI of the recommended party wear.'),
      casual: z.string().describe('Data URI of the recommended casual wear.'),
      formal: z.string().describe('Data URI of the recommended formal wear.'),
      winter: z.string().describe('Data URI of the recommended winter wear.'),
      footwear: z.string().describe('Data URI of the recommended footwear.'),
      accessories: z.string().describe('Data URI of the recommended accessories.'),
      reasoning: z.string().describe('Explanation of why this combination was chosen.'),
    })
  ).describe('Array of recommended outfit combinations.'),
});
export type OutfitRecommendationOutput = z.infer<typeof OutfitRecommendationOutputSchema>;

export async function recommendOutfit(input: OutfitRecommendationInput): Promise<OutfitRecommendationOutput> {
  return recommendOutfitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'outfitRecommendationPrompt',
  input: {schema: OutfitRecommendationInputSchema},
  output: {schema: OutfitRecommendationOutputSchema},
  prompt: `You are a personal stylist that suggests outfits based on uploaded clothing items.

  Consider the occasion, the user's style, and current fashion trends to create stylish and appropriate outfits.
  Ensure each suggested outfit is complete and cohesive.

  Occasion: {{{occasion}}}
  User Style Description: {{{userDescription}}}
  Tops: {{#each tops}}{{{media url=this}}} {{/each}}
  Bottoms: {{#each bottoms}}{{{media url=this}}} {{/each}}
  Dresses: {{#each dresses}}{{{media url=this}}} {{/each}}
  Ethnic Wear: {{#each ethnicWear}}{{{media url=this}}} {{/each}}
  Party Wear: {{#each partyWear}}{{{media url=this}}} {{/each}}
  Casual Wear: {{#each casual}}{{{media url=this}}} {{/each}}
  Formal Wear: {{#each formal}}{{{media url=this}}} {{/each}}
  Winter Wear: {{#each winter}}{{{media url=this}}} {{/each}}
  Footwear: {{#each footwear}}{{{media url=this}}} {{/each}}
  Accessories: {{#each accessories}}{{{media url=this}}} {{/each}}

  Recommend a few different outfit combinations suitable for the specified occasion.  For each outfit, explain your reasoning, highlighting how the items complement each other and suit the event.
  Ensure that the outfit combinations make use of the clothing that has been uploaded.

  Return the outfit suggestions as a JSON object.
`,
});

const recommendOutfitFlow = ai.defineFlow(
  {
    name: 'recommendOutfitFlow',
    inputSchema: OutfitRecommendationInputSchema,
    outputSchema: OutfitRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
