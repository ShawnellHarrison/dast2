'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting personalized daily quests to users.
 *
 * The flow takes user's past progress and interests as input and returns a list of personalized quest recommendations.
 *
 * @exported suggestDailyQuests - An async function that triggers the daily quest suggestion flow.
 * @exported SuggestDailyQuestsInput - The TypeScript interface for the input to the suggestDailyQuests function.
 * @exported SuggestDailyQuestsOutput - The TypeScript interface for the output of the suggestDailyQuests function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';


const SuggestDailyQuestsInputSchema = z.object({
    pastProgress: z.string().describe('A summary of the user\'s past progress, including completed quests and experience points gained.'),
    interests: z.string().describe('A description of the user\'s interests and preferences.'),
    questCategories: z.array(z.string()).describe('A list of available quest categories (e.g., Learn, Fitness, Social).')
});
export type SuggestDailyQuestsInput = z.infer<typeof SuggestDailyQuestsInputSchema>;

const SuggestDailyQuestsOutputSchema = z.array(
    z.object({
        title: z.string().describe('The title of the suggested quest.'),
        xp: z.number().describe('The experience points (XP) awarded for completing the quest.'),
        category: z.string().describe('The category of the quest (e.g., Learn, Fitness, Social).')
    })
);
export type SuggestDailyQuestsOutput = z.infer<typeof SuggestDailyQuestsOutputSchema>;

export async function suggestDailyQuests(input: SuggestDailyQuestsInput): Promise<SuggestDailyQuestsOutput> {
    return suggestDailyQuestsFlow(input);
}

const suggestDailyQuestsPrompt = ai.definePrompt({
    name: 'suggestDailyQuestsPrompt',
    input: { schema: SuggestDailyQuestsInputSchema },
    output: { schema: SuggestDailyQuestsOutputSchema },
    prompt: `You are a personal quest assistant. Given the user's past progress, interests, and available quest categories, suggest a list of personalized daily quests.

Past Progress: {{{pastProgress}}}
Interests: {{{interests}}}
Available Quest Categories: {{#each questCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Suggest a list of quests that are both achievable and aligned with the user's interests.  Each quest should have a title, XP value, and category. The output must be a JSON array.
`
});

const suggestDailyQuestsFlow = ai.defineFlow(
    {
        name: 'suggestDailyQuestsFlow',
        inputSchema: SuggestDailyQuestsInputSchema,
        outputSchema: SuggestDailyQuestsOutputSchema,
    },
    async (input) => {
        const { output } = await suggestDailyQuestsPrompt(input);
        return output!;
    }
);
