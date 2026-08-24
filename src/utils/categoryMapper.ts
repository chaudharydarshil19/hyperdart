/**
 * Category Mapper and Query Intent Analyzer for Tourism Explorer
 * Compliant with HyperDart Hackathon Specifications
 */

import type { AttractionCategoryType } from '../types';

export const TOURISM_KEYWORDS = [
  'tourist attraction',
  'tourist attractions',
  'things to do',
  'places to visit',
  'landmarks',
  'sights',
  'points of interest'
] as const;

export const TOURISM_REGEX_PATTERNS = [
  /tourist\s+attractions?\s+(in|near)\s+([A-Za-z0-9_\s-]+)/i,
  /things\s+to\s+do\s+(in|near)\s+([A-Za-z0-9_\s-]+)/i,
  /places\s+to\s+visit\s+(in|near)\s+([A-Za-z0-9_\s-]+)/i,
  /landmarks\s+(in|near)\s+([A-Za-z0-9_\s-]+)/i,
  /sights\s+(in|near)\s+([A-Za-z0-9_\s-]+)/i,
  /points\s+of\s+interest\s+(in|near)\s+([A-Za-z0-9_\s-]+)/i,
  // Template pattern for HD_LOCATION token matching
  /tourist\s+attractions?\s+(in|near)\s+HD_LOCATION(__\w+)?/i,
  /things\s+to\s+do\s+(in|near)\s+HD_LOCATION(__\w+)?/i,
  /places\s+to\s+visit\s+(in|near)\s+HD_LOCATION(__\w+)?/i,
  /landmarks\s+(in|near)\s+HD_LOCATION(__\w+)?/i,
  /sights\s+(in|near)\s+HD_LOCATION(__\w+)?/i,
  /points\s+of\s+interest\s+(in|near)\s+HD_LOCATION(__\w+)?/i,
];

/**
 * Excluded categories that should NEVER be surfaced as primary tourism results
 * (Catering, restaurants, bars, fast food, hotels, lodging, retail commercial shops)
 */
export const EXCLUDED_CATEGORY_PREFIXES = [
  'catering',
  'catering.restaurant',
  'catering.cafe',
  'catering.fast_food',
  'catering.bar',
  'catering.pub',
  'accommodation',
  'accommodation.hotel',
  'accommodation.motel',
  'accommodation.hostel',
  'commercial.supermarket',
  'commercial.clothing',
  'commercial.shopping_mall',
  'service',
  'rental'
];

/**
 * Analyzes natural language query to determine the best Geoapify categories parameter.
 */
export function determineGeoapifyCategory(query: string = ''): string {
  const q = query.toLowerCase();

  if (q.includes('museum') || q.includes('gallery') || q.includes('art')) {
    return 'entertainment.museum,tourism.sights';
  }
  if (q.includes('landmark') || q.includes('famous')) {
    return 'tourism.sights,heritage,building.historic';
  }
  if (q.includes('monument') || q.includes('statue') || q.includes('memorial')) {
    return 'heritage.monument,tourism.sights';
  }
  if (q.includes('history') || q.includes('historical') || q.includes('castle') || q.includes('palace') || q.includes('temple') || q.includes('shrine')) {
    return 'heritage.historic_place,heritage,building.historic,tourism.sights';
  }
  if (q.includes('view') || q.includes('viewpoint') || q.includes('scenic') || q.includes('nature') || q.includes('park')) {
    return 'tourism.attraction.viewpoint,natural,tourism.sights';
  }

  // Default required category as specified in hackathon doc
  return 'tourism.sights';
}

/**
 * Tests whether a place's category list is strictly tourism/sight related and free from excluded types.
 */
export function isAllowedTourismPlace(categories: string[] = []): boolean {
  if (!categories || categories.length === 0) return true;

  // If every category is purely in excluded categories and no tourism/heritage tag exists
  const hasTourismOrHeritage = categories.some(cat => 
    cat.startsWith('tourism') || 
    cat.startsWith('heritage') || 
    cat.startsWith('entertainment.museum') ||
    cat.startsWith('building.historic') ||
    cat.startsWith('natural') ||
    cat.startsWith('leisure.park')
  );

  const isExplicitlyExcluded = categories.some(cat => 
    cat === 'catering.restaurant' ||
    cat === 'catering.fast_food' ||
    cat === 'catering.bar' ||
    cat === 'accommodation.hotel' ||
    cat === 'accommodation.motel' ||
    cat === 'commercial.supermarket'
  );

  if (isExplicitlyExcluded && !hasTourismOrHeritage) {
    return false;
  }

  return true;
}

/**
 * Formats Geoapify categories array into a clean user-friendly category string and badge type.
 */
export function formatCategory(categories: string[] = []): { label: string; type: AttractionCategoryType } {
  if (!categories || categories.length === 0) {
    return { label: 'Attraction', type: 'sights' };
  }

  if (categories.some(c => c.includes('museum') || c.includes('gallery'))) {
    return { label: 'Museum', type: 'museum' };
  }
  if (categories.some(c => c.includes('monument') || c.includes('memorial'))) {
    return { label: 'Monument', type: 'monument' };
  }
  if (categories.some(c => c.includes('historic') || c.includes('castle') || c.includes('heritage') || c.includes('palace') || c.includes('shrine') || c.includes('temple'))) {
    return { label: 'Historical Site', type: 'historical' };
  }
  if (categories.some(c => c.includes('viewpoint') || c.includes('view') || c.includes('lookout'))) {
    return { label: 'Viewpoint', type: 'viewpoint' };
  }
  if (categories.some(c => c.includes('landmark'))) {
    return { label: 'Landmark', type: 'landmark' };
  }
  if (categories.some(c => c.includes('tourism.sights') || c.includes('attraction'))) {
    return { label: 'Tourist Sight', type: 'sights' };
  }

  // Fallback prettification
  const primary = categories.find(c => c.startsWith('tourism.')) || categories[0];
  const clean = primary.split('.').pop()?.replace(/_/g, ' ') || 'Point of Interest';
  const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);

  return { label: capitalized, type: 'other' };
}

/**
 * Tests if the query matches the component trigger keywords or patterns.
 */
export function matchesTourismIntent(query: string = ''): boolean {
  if (!query) return false;
  const q = query.trim().toLowerCase();
  
  // Keyword check
  if (TOURISM_KEYWORDS.some(kw => q.includes(kw))) {
    return true;
  }

  // Regex pattern check
  return TOURISM_REGEX_PATTERNS.some(regex => regex.test(query));
}
