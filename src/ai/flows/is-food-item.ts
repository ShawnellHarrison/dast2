'use server';

/**
 * @fileOverview This file defines a Genkit flow for determining if a text input is a food item.
 *
 * @exported isFoodItem - An async function that triggers the food item detection flow.
 * @exported IsFoodItemInput - The TypeScript interface for the input.
 * @exported IsFoodItemOutput - The TypeScript interface for the output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IsFoodItemInputSchema = z.object({
  text: z.string().describe('The text to check if it is a food item or grocery.'),
});
export type IsFoodItemInput = z.infer<typeof IsFoodItemInputSchema>;

const IsFoodItemOutputSchema = z.object({
  isFood: z
    .boolean()
    .describe('Whether or not the text is a food item or grocery.'),
  itemName: z
    .string()
    .describe(
      'The name of the food item, extracted from the text. For example, if the input is "buy milk", the output should be "milk".'
    ),
});
export type IsFoodItemOutput = z.infer<typeof IsFoodItemOutputSchema>;

export async function isFoodItem(
  input: IsFoodItemInput
): Promise<IsFoodItemOutput> {
  return isFoodItemFlow(input);
}

const isFoodItemPrompt = ai.definePrompt({
  name: 'isFoodItemPrompt',
  input: { schema: IsFoodItemInputSchema },
  output: { schema: IsFoodItemOutputSchema },
  prompt: `You are an assistant that determines if a piece of text refers to a food or grocery item.

Text: {{{text}}}

Analyze the text. If it's a food or grocery item (e.g., "buy milk", "apples", "get bread"), set 'isFood' to true and extract the food item's name into 'itemName'.
If the text is not a food item (e.g., "go for a run", "read a book"), set 'isFood' to false and 'itemName' to an empty string.
The output must be a JSON object.`,
});

const isFoodItemFlow = ai.defineFlow(
  {
    name: 'isFoodItemFlow',
    inputSchema: IsFoodItemInputSchema,
    outputSchema: IsFoodItemOutputSchema,
  },
  async (input) => {
    const { output } = await isFoodItemPrompt(input);
    return output!;
  }
);
