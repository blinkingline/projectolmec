/** Shuffle-bag: draws every line once (in random order) before any line repeats; remembers progress across visits. */
export function draw<T>(key: string, items: T[]): T {
  const k = `olmec.bag.${key}`;
  let st: { n: number; order: number[]; i: number } | null = null;
  try { st = JSON.parse(localStorage.getItem(k) || 'null'); } catch { /* private mode etc. */ }
  if (!st || st.n !== items.length || st.i >= st.order.length) {
    const last = st && st.n === items.length ? st.order[st.order.length - 1] : -1;
    const order = items.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    if (order.length > 1 && order[0] === last) [order[0], order[1]] = [order[1], order[0]]; // never the same line twice in a row across reshuffles
    st = { n: items.length, order, i: 0 };
  }
  const pick = items[st.order[st.i++]];
  try { localStorage.setItem(k, JSON.stringify(st)); } catch { /* ignore */ }
  return pick;
}

export const GREETING = 'Approach, seeker. I am Geebus, keeper of the Sweet Temple. Prove your mind, and I shall open mine.';

export const NEED_FAVOR = [
  'You have not earned my counsel. Answer my challenge first.',
  'Wisdom is not given freely. Earn it. Press the other button.',
  'The oracle sleeps until you prove yourself worthy. Face my challenge.',
  'Ha! You come to me with empty hands? Answer a question first.',
  'No favor, no wisdom. That is the way of the Sweet Temple.',
  'My lips are sealed. Only a correct answer will unseal them.',
  'The stones will not whisper to the unproven. Challenge me.',
  'Patience. Prove yourself, and then we shall talk about your destiny.',
  'You must pay the toll. The toll is knowing things.',
  'I do not give advice to strangers. Be less of a stranger. Answer something.',
];

export const CHALLENGE_INTRO = [
  'Hear me, seeker. Here is my question.',
  'Many have failed here. Perhaps you will not.',
  'Let us see whether that skull holds anything but echoes.',
  'Answer well, and the temple will reward you.',
  'The torches burn low. Think quickly, mortal.',
  'Here is a question that has humbled kings.',
  'Steady your mind, and listen carefully.',
  'Your trial begins. Do not disappoint the stones.',
  'Tonight, the temple demands knowledge. Prepare yourself.',
  'I have waited centuries to ask this. Try to keep up.',
  'Think carefully. The jaguars are watching.',
  'Speak your answer boldly, or not at all.',
  'A question rises from the depths of the temple.',
  'Let us find out what you are made of.',
  'Brace yourself. This one has teeth.',
];

export const PRAISE = [
  'Correct! You have earned a word of my wisdom.',
  'Impressive. The temple grants you one favor.',
  'Yes. Even a mortal may sometimes know things.',
  'The stones murmur approval. A favor is yours.',
  'Well answered, seeker. You may ask your question.',
  'Correct! Even the jaguars are impressed.',
  'Hm. You were right. I am almost surprised.',
  'The temple smiles upon you. Claim your favor.',
  'Yes! You have the mind of a temple scholar.',
  'That is the answer. Your favor awaits.',
  'Excellent. Few get that one. You may seek my counsel.',
  'You have pleased Geebus. Do not let it go to your head.',
  'Right you are! The torches flare in your honor.',
  'A fine answer. The oracle will hear you now.',
  'Correct. I shall allow you one glimpse beyond the veil.',
  'Yes. Knowledge is the only true treasure of this temple.',
  'Remarkable! Generations of explorers could not have done better.',
  'You have passed the trial. The favor is yours to spend.',
  'Well done. I shall tell the other statues about this.',
  'Correct! The ancients nod their stony heads.',
  'Bold and correct. Those are my favorite kinds of answers.',
  'So it is written, and so you have answered. Favor granted.',
  'The temple doors creak open. You have earned your answer.',
  'Right! Now you may ask what troubles your heart.',
  'Truly the mind of a champion. Take your favor.',
  'Yes, yes! The spirits are dancing in the walls.',
  'That is correct. You may now bother me with your question.',
  'A worthy answer. Even my glasses fog with respect.',
  'You are correct, and the temple is richer for it.',
  'Splendid! The favor is yours, seeker.',
];

export const SCOLD = [
  'Wrong. Another time, perhaps.',
  'No. The temple is disappointed.',
  'Incorrect! The stones remember your failure.',
  'Not even close, mortal. Return when you have studied.',
  'Wrong! The vines tighten in disapproval.',
  'Alas. That is not the answer.',
  'No, no, no. The torches flicker with pity.',
  'Incorrect. The jaguars yawn.',
  'A brave guess, and a wrong one.',
  'The temple cannot reward such an answer.',
  'Wrong! I have seen better answers from a pile of rocks.',
  'No. Even the moss knew that one.',
  'Your answer echoes in the halls, and the halls are not impressed.',
  'That is not it. Do not despair; do reflect.',
  'The spirits shake their heads. So do I. It is a big head.',
  'Incorrect. The Sweet Temple demands better.',
  'Hm. No. The ancient scribes would weep.',
  'Wrong. Study, and come again.',
  'The stones grumble. That was not correct.',
  'No favor for you. The answer eludes you, as it has eluded many.',
  'You were so confident, too. That makes it worse.',
  'Wrong! A torch somewhere goes out in sympathy.',
  'The temple remains silent. Meaning: no.',
  'Incorrect. I shall pretend I did not hear that.',
  'Not today, seeker. Not today.',
  'That answer shall be carved into the Wall of Shame.',
  'Alas, no. The correct answer rests quietly in the dark.',
  'A swing and a miss. Even Geebus is embarrassed for you.',
  'Wrong. But the temple is patient. It has been waiting for centuries.',
  'No. And yet you have the courage to try again, which is something.',
];

export const RITUAL_1 = [
  'Place your hands upon the ancient stone, seeker.',
  'Step closer. Lay your palms upon the cool stone.',
  'Quiet your breath. The oracle awakens.',
  'The ritual begins. Let nothing disturb it.',
];
export const RITUAL_2 = [
  'Close your eyes. Hold your question within your heart. Do not speak it aloud.',
  'Close your eyes and think only of your question. Do not whisper it. The spirits can hear your thoughts.',
  'Shut your eyes. Shape your question in your mind. Make it clear. Make it true.',
  'Let the world fall away. Hold your question in your mind and in your heart, and speak it to no one.',
];
export const RITUAL_3 = [
  'Focus. See your question as a flame. Feed it all your attention…',
  'Focus harder. Let your question grow brighter, and brighter still…',
  'Breathe. Hold your question steady, like a candle in a great wind…',
  'Concentrate. Your question is a stone dropped into the well of the future…',
];
export const RITUAL_4 = [
  'Do not break your concentration. The spirits are gathering…',
  'Do not open your eyes. The temple is stirring…',
  'Hold your thought. The ancient ones are listening…',
  'Do not waver. The oracle is reaching for your answer…',
];
export const SILENT = 'The spirits are silent. Your favor has been returned to you. Try again.';
