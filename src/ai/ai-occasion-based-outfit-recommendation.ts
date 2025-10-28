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
  userPhoto: z.string().describe("A data URI of the user's photo."),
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
  hijab: z.array(z.string()).describe('Data URIs of hijabs in the users wardrobe'),
});
export type OutfitRecommendationInput = z.infer<typeof OutfitRecommendationInputSchema>;

const OutfitRecommendationOutputSchema = z.object({
  recommendation: z
    .string()
    .describe(
      'Detailed reasoning for the chosen outfit, explaining how the items complement each other and suit the user and occasion.'
    ),
  styledPhotoDataUri: z
    .string()
    .describe(
      "A data URI of the user's photo, redrawn to show them wearing the recommended outfit with appropriate makeup."
    ),
});
export type OutfitRecommendationOutput = z.infer<typeof OutfitRecommendationOutputSchema>;


export async function recommendOutfit(input: OutfitRecommendationInput): Promise<OutfitRecommendationOutput> {
  return recommendOutfitFlow(input);
}


const recommendationPrompt = ai.definePrompt({
    name: 'outfitRecommendationPrompt',
    input: { schema: OutfitRecommendationInputSchema },
    output: {
      schema: z.object({
        recommendation: z.string().describe("Detailed reasoning for the chosen outfit, explaining how the items complement each other and suit the user and occasion. Be very specific about the clothes to use as this will be used for image generation."),
        chosenItems: z.object({
            top: z.string().optional().describe("The data URI of the chosen top."),
            bottom: z.string().optional().describe("The data URI of the chosen bottom."),
            dress: z.string().optional().describe("The data URI of the chosen dress."),
            ethnicWear: z.string().optional().describe("The data URI of the chosen ethnic wear."),
            footwear: z.string().optional().describe("The data URI of the chosen footwear."),
            accessory: z.string().optional().describe("The data URI of the chosen accessory."),
            hijab: z.string().optional().describe("The data URI of the chosen hijab."),
        })
      }),
    },
    prompt: `You are a personal stylist. Your task is to recommend the best outfit from the user's uploaded wardrobe for a specific occasion.
Analyze the user's photo, their clothing items, and the occasion.

- User Photo: {{media url=userPhoto}}
- Occasion: {{{occasion}}}
- User's Style Preferences: {{{userDescription}}}
- Wardrobe Items:
  - Tops: {{#each tops}}{{media url=this}}{{/each}}
  - Bottoms: {{#each bottoms}}{{media url=this}}{{/each}}
  - Dresses: {{#each dresses}}{{media url=this}}{{/each}}
  - Ethnic Wear: {{#each ethnicWear}}{{media url=this}}{{/each}}
  - Party Wear: {{#each partyWear}}{{media url=this}}{{/each}}
  - Casual: {{#each casual}}{{media url=this}}{{/each}}
  - Formal: {{#each formal}}{{media url=this}}{{/each}}
  - Winter Wear: {{#each winter}}{{media url=this}}{{/each}}
  - Footwear: {{#each footwear}}{{media url=this}}{{/each}}
  - Accessories: {{#each accessories}}{{media url=this}}{{/each}}
  - Hijabs: {{#each hijab}}{{media url=this}}{{/each}}

Based on all this information, choose a combination of items (one top, one bottom OR one dress/ethnic wear, plus appropriate footwear and accessories) that would be the most stylish and suitable. Provide a detailed explanation for your choice, considering color coordination, style matching, and appropriateness for the occasion. Return the data URI of each chosen item in the 'chosenItems' object.`,
  });
  

const recommendOutfitFlow = ai.defineFlow(
  {
    name: 'recommendOutfitFlow',
    inputSchema: OutfitRecommendationInputSchema,
    outputSchema: OutfitRecommendationOutputSchema,
  },
  async (input) => {
    // Step 1: Get a text-based recommendation and the specific items to use.
    const recommendationResponse = await recommendationPrompt(input);
    const { recommendation, chosenItems } = recommendationResponse.output!;

    if (!recommendation || !chosenItems) {
        throw new Error('Could not get outfit recommendation from the model.');
    }

    // Step 2: Build the prompt for the image generation model.
    const imageGenPromptParts = [
        {text: `Using the user's photo as a base, redraw the person to be wearing the outfit described below. Also, apply makeup that is suitable for the occasion '${input.occasion}'. The final image should show the same person from the original photo, but styled in the new outfit with makeup. Do not change the person's identity.`},
        {text: `USER PHOTO TO EDIT:`},
        {media: {url: input.userPhoto}},
        {text: `STYLIST RECOMMENDATION: ${recommendation}`},
        {text: `CLOTHING TO USE:`},
    ];

    if (chosenItems.top) imageGenPromptParts.push({ media: { url: chosenItems.top } });
    if (chosenItems.bottom) imageGenPromptParts.push({ media: { url: chosenItems.bottom } });
    if (chosenItems.dress) imageGenPromptParts.push({ media: { url: chosenItems.dress } });
    if (chosenItems.ethnicWear) imageGenPromptParts.push({ media: { url: chosenItems.ethnicWear } });
    if (chosenItems.footwear) imageGenPromptParts.push({ media: { url: chosenItems.footwear } });
    if (chosenItems.accessory) imageGenPromptParts.push({ media: { url: chosenItems.accessory } });
    if (chosenItems.hijab) imageGenPromptParts.push({ media: { url: chosenItems.hijab } });

    // Step 3: Generate the styled image.
    const imageGenResponse = await ai.generate({
      prompt: imageGenPromptParts,
      model: 'googleai/gemini-2.5-flash-image-preview',
      config: {
        responseModalities: ['IMAGE'],
      },
    });

    const styledPhotoDataUri = imageGenResponse.output?.media?.url;

    if (!styledPhotoDataUri) {
      throw new Error('Could not generate the styled image.');
    }

    return {
      recommendation: recommendation,
      styledPhotoDataUri: styledPhotoDataUri,
    };
  }
);
