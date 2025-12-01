'use server';

/**
 * @fileOverview This file defines a Genkit flow for categorizing a quest.
 *
 * @exported categorizeQuest - An async function that triggers the quest categorization flow.
 * @exported CategorizeQuestInput - The TypeScript interface for the input.
 * @exported CategorizeQuestOutput - The TypeScript interface for the output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CategorizeQuestInputSchema = z.object({
  title: z.string().describe('The title of the quest.'),
});
export type CategorizeQuestInput = z.infer<typeof CategorizeQuestInputSchema>;

const CategorizeQuestOutputSchema = z.object({
  category: z
    .string()
    .describe(
      'The suggested category for the quest (e.g., Fitness, Learn, Work, Chores, Social, Health, Creative).'
    ),
});
export type CategorizeQuestOutput = z.infer<typeof CategorizeQuestOutputSchema>;

export async function categorizeQuest(
  input: CategorizeQuestInput
): Promise<CategorizeQuestOutput> {
  return categorizeQuestFlow(input);
}

const categorizeQuestPrompt = ai.definePrompt({
  name: 'categorizeQuestPrompt',
  input: { schema: CategorizeQuestInputSchema },
  output: { schema: CategorizeQuestOutputSchema },
  prompt: `You are a quest assistant. Given a quest, suggest a category for it.

Quest: {{{title}}}

Suggest a category for this quest (e.g., Fitness, Learn, Work, Chores, Social, Health, Creative). The output must be a JSON object with a 'category' field.`,
});

const categorizeQuestFlow = ai.defineFlow(
  {
    name: 'categorizeQuestFlow',
    inputSchema: CategorizeQuestInputSchema,
    outputSchema: CategorizeQuestOutputSchema,
  },
  async (input) => {
    const { output } = await categorizeQuestPrompt(input);
    return output!;
  }
);
