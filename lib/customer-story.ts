// "How I work with customers": one real, anonymised story from Comcast.
// It shows in `npm run dev` as a draft, and stays off the live site while any TODO(Ufedo) remains.
//
// Keep it anonymous: a role, not a name. Leave out anything Comcast would not want public.
export const customerStory = [
  {
    heading: "The customer",
    text: "TODO(Ufedo): Who was the stakeholder? Give their role and team (for example customer care, field operations or network support) and what they were responsible for.",
  },
  {
    heading: "The problem",
    text: "TODO(Ufedo): What was messy or in conflict? Say what they asked for, what was really wrong, and who disagreed.",
  },
  {
    heading: "What I did",
    text: "TODO(Ufedo): What did you do, in order? Include one decision you made, one thing you said no to, and how you got people to agree.",
  },
  {
    heading: "The result",
    text: "TODO(Ufedo): What changed? Give a number only if you can say what it was before, over what period, and how it was measured.",
  },
];

export const isComplete = (story: { text: string }[]) => !story.some((part) => part.text.includes("TODO(Ufedo)"));
