'use server';

/**
 * @fileOverview This file defines a Genkit flow for categorizing shopping list items.
 *
 * @exported categorizeShoppingItem - An async function that triggers the item categorization flow.
 * @exported CategorizeShoppingItemInput - The TypeScript interface for the input to the categorizeShoppingItem function.
 * @exported CategorizeShoppingItemOutput - The TypeScript interface for the output of the categorizeShoppingItem function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CategorizeShoppingItemInputSchema = z.object({
    itemName: z.string().describe('The name of the shopping list item.'),
});
export type CategorizeShoppingItemInput = z.infer<typeof CategorizeShoppingItemInputSchema>;

const CategorizeShoppingItemOutputSchema = z.object({
    category: z.string().describe('The suggested category for the shopping item (e.g., Dairy, Produce, Pantry).'),
});
export type CategorizeShoppingItemOutput = z.infer<typeof CategorizeShoppingItemOutputSchema>;

export async function categorizeShoppingItem(input: CategorizeShoppingItemInput): Promise<CategorizeShoppingItemOutput> {
    return categorizeShoppingItemFlow(input);
}

const categorizeShoppingItemPrompt = ai.definePrompt({
    name: 'categorizeShoppingItemPrompt',
    input: { schema: CategorizeShoppingItemInputSchema },
    output: { schema: CategorizeShoppingItemOutputSchema },
    prompt: `You are a shopping list assistant. Given a shopping item, suggest a category for it.

Shopping Item: {{{itemName}}}

Suggest a category for this item (e.g., Dairy, Produce, Pantry, Household). The output must be a JSON object with a 'category' field.
`
});

const categorizeShoppingItemFlow = ai.defineFlow(
    {
        name: 'categorizeShoppingItemFlow',
        inputSchema: CategorizeShoppingItemInputSchema,
        outputSchema: CategorizeShoppingItemOutputSchema,
    },
    async (input) => {
        const { output } = await categorizeShoppingItemPrompt(input);
        return output!;
    }
);
