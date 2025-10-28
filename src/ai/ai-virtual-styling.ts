
'use server';
/**
 * @fileOverview Applies virtual makeup, accessories, and clothing to user's photos and suggests hairstyles, so users can visualize the complete look and get ready faster.
 *
 * - applyVirtualStyling - A function that handles the virtual styling process.
 * - ApplyVirtualStylingInput - The input type for the applyVirtualStyling function.
 * - ApplyVirtualStylingOutput - The return type for the applyVirtualStyling function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ApplyVirtualStylingInputSchema = z.object({
  fullBodyPhotoDataUri: z
    .string()
    .describe(
      "A full body photo of the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  handPhotoDataUri: z
    .string()
    .describe(
      "A photo of the user's hands, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  occasion: z.string().describe('The occasion for which the user is getting styled.'),
  makeupPreferences: z.string().optional().describe('The user\'s makeup preferences.'),
  accessoriesPreferences: z.string().optional().describe('The user\'s accessories preferences.'),
  nailPolishPreferences: z.string().optional().describe('The user\'s nail polish color preferences.'),
  hairstylePreferences: z.string().optional().describe('The user\'s hairstyle preferences.'),
  clothingPreferences: z.string().optional().describe('The user\'s clothing preferences.'),
});

export type ApplyVirtualStylingInput = z.infer<typeof ApplyVirtualStylingInputSchema>;

const ApplyVirtualStylingOutputSchema = z.object({
  styledPhotoDataUri: z
    .string()
    .describe(
      'A data URI of the styled photo with virtual makeup and accessories applied to the full body photo.'
    ),
  suggestedHairstyle: z.string().describe('A suggested hairstyle based on the overall look.'),
});

export type ApplyVirtualStylingOutput = z.infer<typeof ApplyVirtualStylingOutputSchema>;

export async function applyVirtualStyling(input: ApplyVirtualStylingInput): Promise<ApplyVirtualStylingOutput> {
  return applyVirtualStylingFlow(input);
}

const applyVirtualStylingFlow = ai.defineFlow(
  {
    name: 'applyVirtualStylingFlow',
    inputSchema: ApplyVirtualStylingInputSchema,
    outputSchema: ApplyVirtualStylingOutputSchema,
  },
  async (input) => {
    // Step 1: Generate the styled image with makeup, accessories, and clothes.
    const stylePrompt = `Redraw the person in this image with a complete outfit suitable for the occasion: "${input.occasion}".
- Apply virtual makeup based on these preferences: ${input.makeupPreferences || 'a natural look'}.
- Add accessories according to these preferences: ${input.accessoriesPreferences || 'minimal and elegant'}.
- Dress the person in an outfit matching these preferences: ${input.clothingPreferences || 'a stylish and appropriate outfit for the occasion'}.
- The person in the image should be the same, but with new clothes, makeup, and accessories.`;

    const styleResponse = await ai.generate({
      prompt: [
        { media: { url: input.fullBodyPhotoDataUri } },
        { text: stylePrompt },
      ],
      model: 'googleai/gemini-2.5-flash-image-preview',
      config: {
        responseModalities: ['IMAGE', 'TEXT'],
      },
    });

    const styledPhotoDataUri = styleResponse.output?.media?.url;

    if (!styledPhotoDataUri) {
      throw new Error('Could not generate styled image.');
    }

    // Step 2: Use the newly styled image to get a hairstyle suggestion.
    const hairstyleSuggestionPrompt = `Based on the person's face shape, outfit, and the occasion "${input.occasion}", suggest a suitable hairstyle. Hairstyle Preferences: ${input.hairstylePreferences || 'no preference'}.`;
    
    const hairstyleResponse = await ai.generate({
        prompt: [
            { media: { url: styledPhotoDataUri } },
            { text: hairstyleSuggestionPrompt }
        ],
        model: 'googleai/gemini-2.5-flash',
    });

    const suggestedHairstyle = hairstyleResponse.text ?? 'An elegant updo would complement this look.';

    return {
      styledPhotoDataUri,
      suggestedHairstyle,
    };
  }
);
