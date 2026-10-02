export type StoryKind = 'Manga' | 'Comic' | 'Book' | 'Document';

export type Story = {
  id: string;
  title: string;
  author: string;
  kind: StoryKind;
  genre: string;
  cover: number;
  progress: number;
  location: string;
  currentVolume: number;
  currentChapter: number;
  description: string;
  palette: 'forest' | 'ember' | 'sage' | 'night';
};

export const stories: Story[] = [
  {
    id: 'ashen-road',
    title: 'The Ashen Road',
    author: 'J. K. Marlowe',
    kind: 'Manga',
    genre: 'Dark Fantasy',
    cover: require('../../assets/runtime/ashen-road.png'),
    progress: 0.68,
    location: 'Vol. 1 · Ch. 5',
    currentVolume: 1,
    currentChapter: 5,
    description:
      'In a world of crumbling kingdoms and forgotten gods, a lone traveler follows the Ashen Road — a path of ruin, memory, and truth.',
    palette: 'forest',
  },
  {
    id: 'blade-of-silence',
    title: 'Blade of Silence',
    author: 'Mira Sato',
    kind: 'Manga',
    genre: 'Adventure',
    cover: require('../../assets/runtime/blade-of-silence.png'),
    progress: 0.34,
    location: 'Vol. 1 · Ch. 3',
    currentVolume: 1,
    currentChapter: 3,
    description:
      'Beneath a red moon, a wandering swordswoman must choose which promise is worth breaking.',
    palette: 'ember',
  },
  {
    id: 'green-between',
    title: 'The Green Between',
    author: 'Elena Vale',
    kind: 'Book',
    genre: 'Fantasy',
    cover: require('../../assets/runtime/green-between.png'),
    progress: 0.12,
    location: 'Chapter 2',
    currentVolume: 1,
    currentChapter: 2,
    description:
      'A hidden door in an old forest leads a mapmaker into the place between every story.',
    palette: 'sage',
  },
  {
    id: 'orbital-horizons',
    title: 'Orbital Horizons',
    author: 'Ari Chen',
    kind: 'Comic',
    genre: 'Science Fiction',
    cover: require('../../assets/runtime/orbital-horizons.png'),
    progress: 0,
    location: 'Issue 1',
    currentVolume: 1,
    currentChapter: 1,
    description:
      'At the edge of a quiet galaxy, one explorer finds a signal that was never meant to arrive.',
    palette: 'night',
  },
];

export const ashenVolumes = [
  {
    number: 1,
    subtitle: 'The Broken Land',
    cover: require('../../assets/runtime/ashen-road.png') as number,
  },
  {
    number: 2,
    subtitle: 'The White Pass',
    cover: require('../../assets/runtime/ashen-volume-2.png') as number,
  },
  {
    number: 3,
    subtitle: 'City of Embers',
    cover: require('../../assets/runtime/ashen-volume-3.png') as number,
  },
];

export const chapterSets: Record<string, string[][]> = {
  'ashen-road': [
    [
      'The Last Village',
      'Ashes and Embers',
      'A Different Sky',
      'The Road Awakens',
      'Some Paths Never Fade',
      'The Silent Forest',
    ],
    [
      'The White Pass',
      'Snowblind',
      'A Distant Fire',
      'Stone and Breath',
      'The Watchtower',
      'Beyond the Peak',
    ],
    [
      'City of Embers',
      'The Red Gate',
      'Smoke Signals',
      'What Remains',
      'The Last Lantern',
      'Dawn Road',
    ],
  ],
  'blade-of-silence': [
    ['Under the Red Moon', 'The Unspoken Oath', 'Lanterns in Rain'],
  ],
  'green-between': [
    ['The Mapmaker', 'The Door in the Trees', 'Where Roots Remember'],
  ],
  'orbital-horizons': [['The Signal', 'A Wider Sky', 'Quiet Orbit']],
};

export function getStory(id: string | undefined): Story {
  return stories.find((story) => story.id === id) ?? stories[0]!;
}
