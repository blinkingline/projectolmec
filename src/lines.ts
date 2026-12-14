export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

export const GREETING = 'Approach, seeker. I am Geebus, keeper of the Sweet Temple. Prove your mind, and I shall open mine.';
export const NEED_FAVOR = [
  'You have not earned my counsel. Answer my challenge first.',
  'Wisdom is not given freely. Earn it. Press the other button.',
  'The oracle sleeps until you prove yourself worthy. Face my challenge.',
];
export const CHALLENGE_INTRO = [
  'Hear me, seeker. Here is my question.',
  'Many have failed here. Perhaps you will not.',
  'Let us see whether that skull holds anything but echoes.',
  'Answer well, and the temple will reward you.',
];
export const PRAISE = [
  'Correct! You have earned a word of my wisdom.',
  'Impressive. The temple grants you one favor.',
  'Yes. Even a mortal may sometimes know things.',
];
export const SCOLD = [
  'Wrong. Another time, perhaps.',
  'No. The temple is disappointed.',
  'Incorrect! The stones remember your failure.',
];
export const RITUAL = [
  'Place your hands upon the ancient stone, seeker.',
  'Close your eyes. Hold your question within your heart. Do not speak it aloud.',
  'Focus. See your question as a flame. Feed it all your attention…',
  'Do not break your concentration. The spirits are gathering…',
];
export const SILENT = 'The spirits are silent. Your favor has been returned to you. Try again.';
