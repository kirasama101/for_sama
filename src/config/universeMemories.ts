/**
 * Centralized memory configuration for "A universe of little things".
 *
 * Replace the 22 placeholder titles, messages, and optional images below with
 * your real memories for Sama — no component edits are required.
 *
 * Image support:
 * - Omit `image` for text-only memory cards.
 * - Or provide `image: { src: '/memories/photo-01.jpg', alt: 'Description', caption?: '...' }`
 *   (or a simple string path like `image: '/memories/photo-01.jpg'`).
 */

export interface MemoryImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface UniverseMemory {
  id: string;
  number: number;
  title: string;
  message: string;
  image?: string | MemoryImage;
}

export const UNIVERSE_MEMORIES: readonly UniverseMemory[] = [
  {
    id: 'memory-01',
    number: 1,
    title: 'Placeholder Memory 01',
    message:
      '[Placeholder 01/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-02',
    number: 2,
    title: 'Placeholder Memory 02',
    message:
      '[Placeholder 02/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-03',
    number: 3,
    title: 'Placeholder Memory 03',
    message:
      '[Placeholder 03/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-04',
    number: 4,
    title: 'Placeholder Memory 04',
    message:
      '[Placeholder 04/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-05',
    number: 5,
    title: 'Placeholder Memory 05',
    message:
      '[Placeholder 05/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-06',
    number: 6,
    title: 'Placeholder Memory 06',
    message:
      '[Placeholder 06/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-07',
    number: 7,
    title: 'Placeholder Memory 07',
    message:
      '[Placeholder 07/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-08',
    number: 8,
    title: 'Placeholder Memory 08',
    message:
      '[Placeholder 08/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-09',
    number: 9,
    title: 'Placeholder Memory 09',
    message:
      '[Placeholder 09/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-10',
    number: 10,
    title: 'Placeholder Memory 10',
    message:
      '[Placeholder 10/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-11',
    number: 11,
    title: 'Placeholder Memory 11',
    message:
      '[Placeholder 11/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-12',
    number: 12,
    title: 'Placeholder Memory 12',
    message:
      '[Placeholder 12/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-13',
    number: 13,
    title: 'Placeholder Memory 13',
    message:
      '[Placeholder 13/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-14',
    number: 14,
    title: 'Placeholder Memory 14',
    message:
      '[Placeholder 14/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-15',
    number: 15,
    title: 'Placeholder Memory 15',
    message:
      '[Placeholder 15/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-16',
    number: 16,
    title: 'Placeholder Memory 16',
    message:
      '[Placeholder 16/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-17',
    number: 17,
    title: 'Placeholder Memory 17',
    message:
      '[Placeholder 17/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-18',
    number: 18,
    title: 'Placeholder Memory 18',
    message:
      '[Placeholder 18/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-19',
    number: 19,
    title: 'Placeholder Memory 19',
    message:
      '[Placeholder 19/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-20',
    number: 20,
    title: 'Placeholder Memory 20',
    message:
      '[Placeholder 20/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-21',
    number: 21,
    title: 'Placeholder Memory 21',
    message:
      '[Placeholder 21/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
  {
    id: 'memory-22',
    number: 22,
    title: 'Placeholder Memory 22',
    message:
      '[Placeholder 22/22] Replace this text with a favorite little memory, inside joke, or moment about Sama.',
  },
];
