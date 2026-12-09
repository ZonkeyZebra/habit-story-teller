// Works out what the person should do next, so the app can steer them there.
// Pure function of the saved state: new user -> habits -> story -> first beat, then prompts for beats, the finale and a new campaign.
import { dayNumber } from './engine.js';
export const STEP_NAMES = ['Habits', 'Story', 'Today'];
export function guide(s, view) {
  const c = s.campaign, first = !c && !s.history.length;
  if (!s.tasks.length) return {
    id: 'habits', step: 1, view: 'habits', go: 'Add a habit',
    title: first ? 'Welcome! Start by adding a habit' : 'Add a habit to keep going',
    text: 'Your story only moves when you do your habits. Add something you want to do regularly, like a walk or reading. You can add more later.'
  };
  if (!c) return view === 'habits'
    ? { id: 'story', step: 2, view: 'story', go: 'Continue to my story', title: 'Habit saved. Add more, or continue', text: 'When you have the habits you want, start your story. You can edit habits any time.' }
    : { id: 'story', step: 2, view: 'story', go: 'Start my story', title: 'Now start your story', text: 'Choose a hero and a genre. Your habits will write the story.' };
  if (c.ending) return {
    id: 'ended', view: 'summary', go: 'See my ending', act: 'restart', actLabel: 'Start a new campaign',
    title: 'Your story is complete', text: 'Read how it ended. When you are ready, start a new campaign. Your habits carry over.'
  };
  if (dayNumber(c) >= c.length) return {
    id: 'finale', view: 'story', go: 'Go to the finale', title: 'It is the final day',
    text: 'Check off today\'s habits on Today, then write the finale on the Story page.'
  };
  if (s.pending.length) return {
    id: 'beat', view: 'today', go: 'Go to Today',
    title: 'Your story is waiting', text: `${s.pending.length} finished ${s.pending.length === 1 ? 'habit is' : 'habits are'} ready to become a story beat.`
  };
  if (!c.beats.length) return {
    id: 'first', step: 3, view: 'today', go: 'Go to Today', title: 'Check off a habit',
    text: 'Do a habit in real life and tick it here. Then press "Start the story" to see your story begin.'
  };
  return null;
}
