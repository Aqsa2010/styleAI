'use server';
/**
 * @fileOverview An AI agent that removes the background from clothing photos.
 *
 * - removeBackgroundFromClothing - A function that handles the background removal process.
 * - RemoveBackgroundFromClothingInput - The input type for the removeBackgroundFromClothing function.
 * - RemoveBackgroundFromClothingOutput - The return type for the removeBackgroundFromClothing function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RemoveBackgroundFromClothingInputSchema = z.object({
  clothingPhotoDataUri: z
    .string()
    .describe(
      "A photo of a clothing item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RemoveBackgroundFromClothingInput = z.infer<typeof RemoveBackgroundFromClothingInputSchema>;

const RemoveBackgroundFromClothingOutputSchema = z.object({
  clothingPhotoWithoutBackgroundDataUri: z
    .string()
    .describe("A photo of the clothing item with the background removed, as a data URI."),
});
export type RemoveBackgroundFromClothingOutput = z.infer<typeof RemoveBackgroundFromClothingOutputSchema>;

export async function removeBackgroundFromClothing(input: RemoveBackgroundFromClothingInput): Promise<RemoveBackgroundFromClothingOutput> {
  return removeBackgroundFromClothingFlow(input);
}

const removeBackgroundFromClothingFlow = ai.defineFlow(
  {
    name: 'removeBackgroundFromClothingFlow',
    inputSchema: RemoveBackgroundFromClothingInputSchema,
    outputSchema: RemoveBackgroundFromClothingOutputSchema,
  },
  async input => {
    const response = await ai.generate({
        prompt: [
            {media: {url: input.clothingPhotoDataUri}},
            {text: `Remove the background from this image of a clothing item. The output should be the clothing item on a transparent background.`},
        ],
        model: 'googleai/gemini-2.5-flash-image-preview',
        config: {
            responseModalities: ['IMAGE'],
        },
    });
    
    const clothingPhotoWithoutBackgroundDataUri = response.output?.media?.url ?? '';

    return { clothingPhotoWithoutBackgroundDataUri };
  }
);
