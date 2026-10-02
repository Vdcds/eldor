import type { LibraryItem, LocalState } from '@/types/library';
import { initialState } from '@/services/libraryLogic';

const createdAt = 1_700_000_000_000;

export const demoItems: LibraryItem[] = [
  {
    id: 'demo-cbz-ashen-road',
    title: 'The Ashen Road',
    author: 'J. K. Marlowe',
    description:
      'A traveler follows a road through a kingdom that has forgotten its own history.',
    filename: 'The Ashen Road.cbz',
    format: 'cbz',
    readingKind: 'comic',
    bytes: 84_934_656,
    createdAt: createdAt + 6,
    pageCount: 28,
    coverUri: '',
  },
  {
    id: 'demo-cbr-blade-of-silence',
    title: 'Blade of Silence',
    author: 'Mira Sato',
    description:
      'A wandering swordswoman must decide which promise is worth breaking.',
    filename: 'Blade of Silence.cbr',
    format: 'cbr',
    readingKind: 'manga',
    bytes: 61_865_984,
    createdAt: createdAt + 5,
    pageCount: 42,
    coverUri: '',
  },
  {
    id: 'demo-pdf-orbital-horizons',
    title: 'Orbital Horizons: An Illustrated Field Guide to the Quiet Galaxy',
    author: 'Ari Chen',
    description:
      'Field notes from the edge of a quiet galaxy, with maps and illustrations.',
    filename: 'Orbital Horizons.pdf',
    format: 'pdf',
    readingKind: 'book',
    bytes: 19_922_944,
    createdAt: createdAt + 4,
    pageCount: 126,
    coverUri: '',
  },
  {
    id: 'demo-epub-green-between',
    title: 'The Green Between',
    author: 'Elena Vale',
    description:
      'A hidden door leads a mapmaker into the place between every story.',
    filename: 'The Green Between.epub',
    format: 'epub',
    readingKind: 'book',
    bytes: 2_097_152,
    createdAt: createdAt + 3,
    pageCount: 18,
    coverUri: '',
  },
  {
    id: 'demo-images-white-pass',
    title: 'The White Pass',
    author: '',
    description: 'A sequence of illustrated pages with no author metadata.',
    filename: 'The White Pass.png',
    format: 'images',
    readingKind: 'comic',
    bytes: 5_242_880,
    createdAt: createdAt + 2,
    pageCount: 1,
    coverUri: '',
  },
  {
    id: 'demo-text-letters',
    title: 'Letters from Elsewhere',
    author: 'N. Rowan',
    description: 'A plain-text story with no embedded cover image.',
    filename: 'Letters from Elsewhere.txt',
    format: 'text',
    readingKind: 'book',
    bytes: 48_128,
    createdAt: createdAt + 1,
    pageCount: 12,
    coverUri: '',
  },
];

export const demoState: LocalState = {
  ...initialState,
  favorites: ['demo-cbr-blade-of-silence'],
  progress: {
    'demo-cbz-ashen-road': { index: 18, updatedAt: createdAt + 8 },
    'demo-cbr-blade-of-silence': { index: 13, updatedAt: createdAt + 7 },
    'demo-epub-green-between': { index: 2, updatedAt: createdAt + 6 },
  },
};

export function demoCoverSource(id: string): number | undefined {
  switch (id) {
    case 'demo-cbz-ashen-road':
      return require('../../assets/runtime/ashen-road.png');
    case 'demo-cbr-blade-of-silence':
      return require('../../assets/runtime/blade-of-silence.png');
    case 'demo-pdf-orbital-horizons':
      return require('../../assets/runtime/orbital-horizons.png');
    case 'demo-epub-green-between':
      return require('../../assets/runtime/green-between.png');
    case 'demo-images-white-pass':
      return require('../../assets/runtime/ashen-volume-2.png');
    default:
      return undefined;
  }
}

export function isDemoItem(id: string) {
  return demoItems.some((item) => item.id === id);
}
