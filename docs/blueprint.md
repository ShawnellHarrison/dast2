# **App Name**: Dasterdly

## Core Features:

- Add Quest: Allow users to add new quests with titles, XP, and categories. Quests are displayed in a list.
- View Stats: Display user stats in cards: current streak (days active), level, and total experience points (XP).
- Complete Quest: Mark quests as complete to gain XP and rewards.
- Daily Quest Recommendation Tool: Suggest personalized daily quests to users based on their progress and interests, to provide encouragement and motivation.

## Style Guidelines:

- Primary color: Intense blue-violet (#8F36FF) derived from the background gradient. RGB conversion assumes the specified background's 'to bottom right' distribution.
- Background color: Soft lavender (#D8C8FF) using a desaturated, brightened version of the primary hue, appropriate for a light scheme.
- Accent color: Electric indigo (#384BFF), an analogous hue creating vivid contrast against the lavender background.
- Body and headline font: 'Inter', a sans-serif font suitable for both headlines and body text.
- Lucide React icons with a consistent stroke weight, color-matched to the accent color. Examples include NotebookPen, ShoppingCart, Star, Plus, and Check.
- Glassmorphism effects throughout the app. This is achieved using translucent white backgrounds, subtle blurs, and light-border highlights. Elements utilizing glassmorphism include toolbar bubbles, stat cards, quest entries, and the date header.
- Use subtle pulse animations on interactive elements such as toolbar icons and the quest input field to guide user attention. CSS animations are implemented with Tailwind CSS.