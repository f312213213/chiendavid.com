import 'server-only';
import generatedTrips from './trips.generated.json';

export interface TripImage {
  src: string;
  alt: string;
  caption?: string;
  blurDataURL?: string;
}

export interface Trip {
  slug: string;
  title: string;
  date: string;
  displayDate: string;
  location: string;
  description: string;
  coverSrc: string;
  coverAlt: string;
  coverBlurDataURL?: string;
  lat?: number;
  lng?: number;
  order?: number;
  images: TripImage[];
  rotation: number;
}

function formatDate(date: string): string {
  const [year, month] = date.split('-');
  if (!month) return year;
  const d = new Date(Number(year), Number(month) - 1);
  return d.toLocaleDateString('en', { month: 'long', year: 'numeric' });
}

// Mulberry32 PRNG — returns a function that yields 0–1 floats from a seed
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSlug(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = ((hash << 5) - hash + slug.charCodeAt(i)) | 0;
  }
  return hash;
}

type GeneratedTrip = Omit<Trip, 'displayDate' | 'coverSrc' | 'coverAlt' | 'coverBlurDataURL' | 'rotation'>;

/**
 * Trips come from public/travel/<slug>/ (meta.json + images), collected at build time by
 * scripts/generate-trips.mjs. To add a trip, create the folder; dev/build regenerate the data.
 */
const allTrips: Trip[] = (() => {
  const trips: Trip[] = (generatedTrips as GeneratedTrip[]).map(trip => ({
    ...trip,
    displayDate: formatDate(trip.date),
    coverSrc: trip.images[0]?.src ?? '',
    coverAlt: trip.images[0]?.alt ?? trip.title,
    coverBlurDataURL: trip.images[0]?.blurDataURL,
    rotation: 0, // assigned after sorting
  }));

  const sorted = trips.sort((a, b) => {
    // Sort by explicit order first (lower = first), then by date descending
    const orderA = a.order ?? Infinity;
    const orderB = b.order ?? Infinity;
    if (orderA !== orderB) return orderB - orderA;
    return b.date.localeCompare(a.date);
  });

  // Assign varied rotations: alternating sign guarantees visual scatter,
  // PRNG magnitude keeps each card's tilt unique
  sorted.forEach((trip, i) => {
    const rand = mulberry32(hashSlug(trip.slug));
    const isFeatured = i === 0;
    const maxDeg = isFeatured ? 3 : 7;
    const minDeg = isFeatured ? 0.5 : 1.5;
    const mag = minDeg + rand() * (maxDeg - minDeg);
    const sign = i % 2 === 0 ? 1 : -1;
    trip.rotation = Math.round(sign * mag * 10) / 10;
  });

  return sorted;
})();

export async function getAllTrips(): Promise<Trip[]> {
  return allTrips;
}
