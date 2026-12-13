export const MINDFUL_PROMPTS: string[] = [
  "Pause for a slow breath. Let your eyes rest on the first colour that stands out.",
  "Look around without rushing. What quiet tone has been waiting in this room?",
  "Let your shoulders soften if they want to. Notice where the light settles. What colour is it resting on?",
  "You don't need to capture everything. Just find one colour that helps you feel present.",
  "Let your gaze wander to the edges of the room. What gentle shade would you normally miss?",
  "Take a moment to settle in. Look for a colour nearby that feels steady and warm.",
  "Breathe out slowly. Look for a shadow. What hidden colour lives inside it?",
  "Set aside whatever was loud a minute ago. Find a colour that feels quiet.",
  "Look up from the screen for a few seconds. Bring back a single colour from your surroundings.",
  "Choose something ordinary within reach and look closely. It holds more than one shade.",
  "Give yourself permission to go slowly. Which colour near you feels most like you today?",
  "Close enough is enough. Your eyes aren't a camera. Noticing is the whole practice.",
  "Let the light guide you. Find the softest tone you can see from right where you are.",
  "Find something worn, weathered or natural nearby. Imagine the colours you'd need to mix to paint it.",
  "Find a colour that feels like a warm blanket. Let your eyes rest there for a moment.",
  "Look for the colour of something you'd happily curl up beside.",
  "What colour nearby feels like a cup of something warm? Stay with it for a breath.",
  "Find a soft corner of the room. What colour is keeping it cozy?",
  "Look for a colour that feels like a quiet afternoon. There's no hurry here.",
  "Notice a colour that makes this space feel a little more like home.",
  "There's no right colour to find. Whatever your eyes land on is exactly enough.",
  "If your mind wanders, that's okay. Gently bring your eyes back to a colour and begin again.",
  "You can't do this wrong. Look around and see what's already here.",
  "Let today's colour be whatever it is. You don't have to change a thing.",
  "A busy mind is welcome here too. Find one colour and let it be the only task.",
  "Nothing needs fixing right now. Just notice one colour exactly as it is.",
  "You took a moment for yourself, and that matters. Now find one colour that catches your eye.",
  "Well done for pausing. Let your eyes find a colour that feels good to look at.",
  "You're already doing it. Looking is noticing, and noticing is enough.",
  "Start small. One colour is a complete practice.",
  "You've been carrying a lot. For this moment, your only job is to look.",
  "Each time you notice a colour, you come back to now. Let's find one together.",
  "Look at the world with kind eyes. Which colour feels gentle to you right now?",
  "Be as gentle with yourself as the softest colour you can find.",
  "Find a colour that feels like a quiet hello. Say it back to yourself softly.",
  "You deserve a slow moment. Let one colour be your reward.",
  "Look for a colour that makes you feel a little more cared for.",
  "Notice something in the room that's quietly beautiful. It doesn't need to be anything special.",
  "Let everything blur for a second, then let one colour come into focus.",
  "Take a slow breath in, then out. On the exhale, let your eyes land on a single colour.",
  "Look at the lightest thing you can see, then the darkest. Which one do you want to rest on?",
  "Find a colour in the light itself. Is it golden, silvery, warm or cool?",
  "Notice where colours meet. What does the edge between two of them look like?",
  "Look out of a window if you can. What colour is the sky, or the light, right now?",
  "Find a colour that's just a little different from what you expected. Take a moment to enjoy it.",
  "Choose a colour and name it in your own words, not the official name. What would you call it?",
];

export function getTimeGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'It is time for a quiet morning';
  if (hour >= 12 && hour < 17) return 'Enjoy a slow afternoon';
  if (hour >= 17 && hour < 21) return 'Wind down for a soft evening';
  return 'Have a quiet, still night';
}

export function pickRandomPrompt(exclude?: string): string {
  const pool = exclude
    ? MINDFUL_PROMPTS.filter((p) => p !== exclude)
    : MINDFUL_PROMPTS;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? MINDFUL_PROMPTS[0];
}
