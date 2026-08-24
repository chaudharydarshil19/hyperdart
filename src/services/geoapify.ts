/**
 * Geoapify Places API Service & Transformer
 * Compliant with HyperDart Hackathon Specifications
 */

import type { GeoapifyResponse, GeoapifyFeature, AttractionItem } from '../types';
import { isAllowedTourismPlace, formatCategory } from '../utils/categoryMapper';

const GEOAPIFY_PLACES_BASE_URL = 'https://api.geoapify.com/v2/places';

/**
 * Constructs the standard Geoapify Places API URL.
 * Order: longitude,latitude (per Geoapify requirements)
 * Limit: 20
 * Filter: circle:{longitude},{latitude},5000
 */
export function buildGeoapifyPlacesUrl(
  lat: number,
  lon: number,
  categories: string = 'tourism.sights',
  apiKey: string = '',
  radiusMeters: number = 5000
): string {
  // Ensure longitude,latitude order for Geoapify circle filter
  const filter = `circle:${lon},${lat},${radiusMeters}`;
  const encodedCategories = encodeURIComponent(categories);
  const encodedFilter = encodeURIComponent(filter);

  return `${GEOAPIFY_PLACES_BASE_URL}?categories=${encodedCategories}&filter=${encodedFilter}&limit=20&apiKey=${apiKey}`;
}

/**
 * Transforms raw Geoapify GeoJSON Features into cleaned AttractionItem objects.
 * Applies filtering to exclude unwanted categories (restaurants, hotels, etc.)
 * Strips out empty descriptions as per component requirements.
 */
export function transformGeoapifyResponse(response: GeoapifyResponse): AttractionItem[] {
  if (!response || !Array.isArray(response.features)) {
    return [];
  }

  const items: AttractionItem[] = [];

  for (const feature of response.features) {
    if (!feature || !feature.properties) continue;

    const props = feature.properties;
    const rawCategories = props.categories || [];

    // Filter out non-tourism/irrelevant categories
    if (!isAllowedTourismPlace(rawCategories)) {
      continue;
    }

    // Name resolution: prefer properties.name, fallback to formatted address fragment
    const name = props.name?.trim() || props.formatted?.split(',')[0]?.trim();
    if (!name) continue;

    // Coordinate resolution: check properties first, then geometry coordinates [lon, lat]
    const lon = typeof props.lon === 'number' ? props.lon : feature.geometry?.coordinates?.[0];
    const lat = typeof props.lat === 'number' ? props.lat : feature.geometry?.coordinates?.[1];

    if (typeof lat !== 'number' || typeof lon !== 'number' || isNaN(lat) || isNaN(lon)) {
      continue;
    }

    // Description is optional; the component should not display an empty description
    const rawDesc = props.description?.trim();
    const description = rawDesc && rawDesc.length > 0 ? rawDesc : undefined;

    const { label, type } = formatCategory(rawCategories);

    items.push({
      id: props.place_id || `${lat.toFixed(5)}_${lon.toFixed(5)}_${name.slice(0, 10)}`,
      name,
      category: label,
      categoryType: type,
      rawCategories,
      lat,
      lon,
      description,
      formattedAddress: props.formatted,
      city: props.city,
      distanceMeters: props.distance,
      website: props.website
    });
  }

  return items;
}

/**
 * Fetches tourism places from Geoapify Places API.
 * Falls back to high quality mock data when no API key is present so the component can be reviewed instantly.
 */
export async function fetchTourismPlaces(
  lat: number,
  lon: number,
  categories: string = 'tourism.sights',
  apiKey?: string,
  cityName?: string
): Promise<{ attractions: AttractionItem[]; rawResponse?: GeoapifyResponse; usedMock: boolean }> {
  if (apiKey && apiKey.trim().length > 0) {
    const url = buildGeoapifyPlacesUrl(lat, lon, categories, apiKey.trim());
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Geoapify API Error (${response.status}): ${response.statusText}`);
      }
      const data: GeoapifyResponse = await response.json();
      const attractions = transformGeoapifyResponse(data);
      return { attractions, rawResponse: data, usedMock: false };
    } catch (err: any) {
      console.warn(`[Geoapify] Live API call failed, falling back to mock dataset:`, err.message);
      // If live fails, fallback to realistic mock
    }
  }

  // Generate realistic GeoJSON response matching Geoapify specification
  const mockGeojson = generateMockGeoapifyResponse(lat, lon, cityName || 'City');
  const attractions = transformGeoapifyResponse(mockGeojson);

  return {
    attractions,
    rawResponse: mockGeojson,
    usedMock: true
  };
}

/**
 * Curated authentic mock datasets for popular world destinations
 */
const CITY_MOCKS: Record<string, GeoapifyFeature[]> = {
  'new york': [
    {
      type: 'Feature',
      properties: {
        name: 'Statue of Liberty',
        categories: ['tourism.sights', 'heritage.monument', 'building.historic'],
        city: 'New York',
        formatted: 'Statue of Liberty, Liberty Island, New York, NY 10004, United States',
        description: 'Iconic colossal neoclassical sculpture on Liberty Island in New York Harbor.',
        lon: -74.0445,
        lat: 40.6892,
        website: 'https://www.nps.gov/stli'
      },
      geometry: { type: 'Point', coordinates: [-74.0445, 40.6892] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Empire State Building',
        categories: ['tourism.sights', 'tourism.attraction.viewpoint', 'building.historic'],
        city: 'New York',
        formatted: '350 5th Ave, New York, NY 10118, United States',
        description: 'Famous 102-story Art Deco skyscraper with world-renowned 360-degree observation decks.',
        lon: -73.9857,
        lat: 40.7484,
        website: 'https://www.esbnyc.com'
      },
      geometry: { type: 'Point', coordinates: [-73.9857, 40.7484] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Central Park',
        categories: ['tourism.sights', 'natural', 'leisure.park'],
        city: 'New York',
        formatted: 'Central Park, New York, NY, United States',
        description: 'Expansive urban park featuring sprawling walking trails, lakes, theater, and tranquil gardens.',
        lon: -73.9654,
        lat: 40.7829
      },
      geometry: { type: 'Point', coordinates: [-73.9654, 40.7829] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'The Metropolitan Museum of Art',
        categories: ['entertainment.museum', 'tourism.sights'],
        city: 'New York',
        formatted: '1000 5th Ave, New York, NY 10028, United States',
        description: 'One of the world\'s largest and finest art museums spanning over 5,000 years of global culture.',
        lon: -73.9632,
        lat: 40.7794,
        website: 'https://www.metmuseum.org'
      },
      geometry: { type: 'Point', coordinates: [-73.9632, 40.7794] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Brooklyn Bridge',
        categories: ['tourism.sights', 'heritage.historic_place', 'heritage.monument'],
        city: 'New York',
        formatted: 'Brooklyn Bridge, New York, NY 10038, United States',
        description: 'Historic hybrid cable-stayed suspension bridge connecting Manhattan and Brooklyn across the East River.',
        lon: -73.9969,
        lat: 40.7061
      },
      geometry: { type: 'Point', coordinates: [-73.9969, 40.7061] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Times Square',
        categories: ['tourism.sights', 'tourism.attraction'],
        city: 'New York',
        formatted: 'Times Square, Manhattan, NY 10036, United States',
        description: 'Bustling commercial and entertainment hub known for luminous neon billboards and Broadway theaters.',
        lon: -73.9851,
        lat: 40.7580
      },
      geometry: { type: 'Point', coordinates: [-73.9851, 40.7580] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Top of the Rock (Rockefeller Center)',
        categories: ['tourism.attraction.viewpoint', 'tourism.sights'],
        city: 'New York',
        formatted: '30 Rockefeller Plaza, New York, NY 10112, United States',
        description: 'Multi-tiered observatory deck with unobstructed panoramic views of Central Park and the skyline.',
        lon: -73.9787,
        lat: 40.7587
      },
      geometry: { type: 'Point', coordinates: [-73.9787, 40.7587] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'National September 11 Memorial & Museum',
        categories: ['heritage.monument', 'entertainment.museum', 'tourism.sights'],
        city: 'New York',
        formatted: '180 Greenwich St, New York, NY 10007, United States',
        description: 'Solemn memorial tribute with twin reflecting pools honoring the victims of the 2001 & 1993 attacks.',
        lon: -74.0134,
        lat: 40.7115
      },
      geometry: { type: 'Point', coordinates: [-74.0134, 40.7115] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'The High Line',
        categories: ['tourism.sights', 'natural', 'leisure.park'],
        city: 'New York',
        formatted: 'The High Line, New York, NY 10011, United States',
        description: 'Elevated 1.45-mile linear park and greenway created on a historic former New York Central Railroad spur.',
        lon: -74.0048,
        lat: 40.7480
      },
      geometry: { type: 'Point', coordinates: [-74.0048, 40.7480] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Grand Central Terminal',
        categories: ['heritage.historic_place', 'building.historic', 'tourism.sights'],
        city: 'New York',
        formatted: '89 E 42nd St, New York, NY 10017, United States',
        description: 'Architectural Beaux-Arts landmark rail terminal with celestial ceiling mural and iconic four-faced clock.',
        lon: -73.9772,
        lat: 40.7527
      },
      geometry: { type: 'Point', coordinates: [-73.9772, 40.7527] }
    }
  ],
  'paris': [
    {
      type: 'Feature',
      properties: {
        name: 'Eiffel Tower (Tour Eiffel)',
        categories: ['tourism.sights', 'heritage.monument', 'tourism.attraction.viewpoint'],
        city: 'Paris',
        formatted: 'Champ de Mars, 5 Av. Anatole France, 75007 Paris, France',
        description: 'World-famous 19th-century wrought-iron lattice tower offering iconic skyline views of Paris.',
        lon: 2.2945,
        lat: 48.8584
      },
      geometry: { type: 'Point', coordinates: [2.2945, 48.8584] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Musée du Louvre',
        categories: ['entertainment.museum', 'tourism.sights', 'heritage.historic_place'],
        city: 'Paris',
        formatted: 'Rue de Rivoli, 75001 Paris, France',
        description: 'Historic palace and world\'s most-visited museum housing the Mona Lisa and Venus de Milo.',
        lon: 2.3376,
        lat: 48.8606
      },
      geometry: { type: 'Point', coordinates: [2.3376, 48.8606] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Cathédrale Notre-Dame de Paris',
        categories: ['heritage.historic_place', 'heritage.monument', 'tourism.sights'],
        city: 'Paris',
        formatted: '6 Parvis Notre-Dame - Pl. Jean-Paul II, 75004 Paris, France',
        description: 'Masterpiece of French Gothic architecture on Île de la Cité dating back to the 12th century.',
        lon: 2.3499,
        lat: 48.8530
      },
      geometry: { type: 'Point', coordinates: [2.3499, 48.8530] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Arc de Triomphe',
        categories: ['heritage.monument', 'tourism.sights', 'tourism.attraction.viewpoint'],
        city: 'Paris',
        formatted: 'Pl. Charles de Gaulle, 75008 Paris, France',
        description: 'Triumphal arch honoring those who fought for France, featuring the Tomb of the Unknown Soldier.',
        lon: 2.2950,
        lat: 48.8738
      },
      geometry: { type: 'Point', coordinates: [2.2950, 48.8738] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Basilique du Sacré-Cœur de Montmartre',
        categories: ['heritage.historic_place', 'tourism.sights', 'tourism.attraction.viewpoint'],
        city: 'Paris',
        formatted: '35 Rue du Chevalier de la Barre, 75018 Paris, France',
        description: 'Romano-Byzantine basilica perched on the summit of the butte Montmartre, highest point in Paris.',
        lon: 2.3431,
        lat: 48.8867
      },
      geometry: { type: 'Point', coordinates: [2.3431, 48.8867] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Musée d\'Orsay',
        categories: ['entertainment.museum', 'tourism.sights'],
        city: 'Paris',
        formatted: '1 Rue de la Légion d\'Honneur, 75007 Paris, France',
        description: 'Renowned art museum located in a Beaux-Arts railway station, showcasing Impressionist masterpieces.',
        lon: 2.3266,
        lat: 48.8600
      },
      geometry: { type: 'Point', coordinates: [2.3266, 48.8600] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Sainte-Chapelle',
        categories: ['heritage.historic_place', 'building.historic', 'tourism.sights'],
        city: 'Paris',
        formatted: '10 Bd du Palais, 75001 Paris, France',
        description: 'Royal medieval Gothic chapel with breath-taking 13th-century stained glass windows.',
        lon: 2.3450,
        lat: 48.8554
      },
      geometry: { type: 'Point', coordinates: [2.3450, 48.8554] }
    }
  ],
  'kyoto': [
    {
      type: 'Feature',
      properties: {
        name: 'Fushimi Inari Taisha',
        categories: ['tourism.sights', 'heritage.historic_place', 'heritage.monument'],
        city: 'Kyoto',
        formatted: '68 Fukakusa Yabunouchicho, Fushimi Ward, Kyoto, 612-0882, Japan',
        description: 'Famous Shinto shrine renowned for thousands of vermilion torii gates winding up Mount Inari.',
        lon: 135.7727,
        lat: 34.9671
      },
      geometry: { type: 'Point', coordinates: [135.7727, 34.9671] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kinkaku-ji (Golden Pavilion)',
        categories: ['tourism.sights', 'heritage.historic_place', 'building.historic'],
        city: 'Kyoto',
        formatted: '1 Kinkakujicho, Kita Ward, Kyoto, 603-8361, Japan',
        description: 'Zen Buddhist temple with top two floors completely covered in pure gold leaf reflecting over a mirror pond.',
        lon: 135.7292,
        lat: 35.0394
      },
      geometry: { type: 'Point', coordinates: [135.7292, 35.0394] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kiyomizu-dera',
        categories: ['heritage.historic_place', 'tourism.sights', 'tourism.attraction.viewpoint'],
        city: 'Kyoto',
        formatted: '1 Chome-294 Kiyomizu, Higashiyama Ward, Kyoto, 605-0862, Japan',
        description: 'Historic wooden temple founded in 778, perched on Mount Otowa with sweeping city vistas.',
        lon: 135.7850,
        lat: 34.9949
      },
      geometry: { type: 'Point', coordinates: [135.7850, 34.9949] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Arashiyama Bamboo Grove',
        categories: ['tourism.sights', 'natural', 'tourism.attraction'],
        city: 'Kyoto',
        formatted: 'Arashiyama, Ukyo Ward, Kyoto, Japan',
        description: 'Atmospheric forest path lined with towering green bamboo stalks swaying with the mountain wind.',
        lon: 135.6713,
        lat: 35.0168
      },
      geometry: { type: 'Point', coordinates: [135.6713, 35.0168] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Nijo Castle',
        categories: ['heritage.historic_place', 'building.historic', 'tourism.sights'],
        city: 'Kyoto',
        formatted: '541 Nijojocho, Nakagyo Ward, Kyoto, 604-8301, Japan',
        description: '17th-century Tokugawa Shogunate castle featuring famous nightingale squeaking wooden floors.',
        lon: 135.7482,
        lat: 35.0142
      },
      geometry: { type: 'Point', coordinates: [135.7482, 35.0142] }
    }
  ],
  'rome': [
    {
      type: 'Feature',
      properties: {
        name: 'Colosseum (Flavian Amphitheatre)',
        categories: ['heritage.monument', 'heritage.historic_place', 'tourism.sights'],
        city: 'Rome',
        formatted: 'Piazza del Colosseo, 1, 00184 Roma RM, Italy',
        description: 'Grandest ancient Roman amphitheatre ever built, host to historic gladiatorial contests.',
        lon: 12.4922,
        lat: 41.8902
      },
      geometry: { type: 'Point', coordinates: [12.4922, 41.8902] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Pantheon',
        categories: ['heritage.historic_place', 'building.historic', 'tourism.sights'],
        city: 'Rome',
        formatted: 'Piazza della Rotonda, 00186 Roma RM, Italy',
        description: 'Immaculately preserved Roman temple famed for its massive unreinforced concrete dome and oculus.',
        lon: 12.4769,
        lat: 41.8986
      },
      geometry: { type: 'Point', coordinates: [12.4769, 41.8986] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Trevi Fountain (Fontana di Trevi)',
        categories: ['heritage.monument', 'tourism.sights'],
        city: 'Rome',
        formatted: 'Piazza di Trevi, 00187 Roma RM, Italy',
        description: 'Magnificent 18th-century Baroque fountain depicting the god Oceanus on a triumphal chariot.',
        lon: 12.4833,
        lat: 41.9009
      },
      geometry: { type: 'Point', coordinates: [12.4833, 41.9009] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Roman Forum & Palatine Hill',
        categories: ['heritage.historic_place', 'tourism.sights'],
        city: 'Rome',
        formatted: 'Via della Salara Vecchia, 5/6, 00186 Roma RM, Italy',
        description: 'The ancient civic, religious, and political center of the Roman Empire amidst monumental ruins.',
        lon: 12.4853,
        lat: 41.8925
      },
      geometry: { type: 'Point', coordinates: [12.4853, 41.8925] }
    }
  ]
};

/**
 * Generates mock GeoJSON data when testing without API key
 */
function generateMockGeoapifyResponse(
  lat: number,
  lon: number,
  cityName: string
): GeoapifyResponse {
  const normCity = cityName.toLowerCase().trim();
  
  for (const [key, features] of Object.entries(CITY_MOCKS)) {
    if (normCity.includes(key) || key.includes(normCity)) {
      return {
        type: 'FeatureCollection',
        features
      };
    }
  }

  // Dynamic realistic generation around given coordinates
  const baseFeatures: GeoapifyFeature[] = [
    {
      type: 'Feature',
      properties: {
        name: `${cityName} Historic Old Town`,
        categories: ['heritage.historic_place', 'tourism.sights'],
        city: cityName,
        formatted: `Old Town Center, ${cityName}`,
        description: `Charming historic core of ${cityName} featuring preserved heritage architecture and vibrant squares.`,
        lon: lon + 0.003,
        lat: lat + 0.002
      },
      geometry: { type: 'Point', coordinates: [lon + 0.003, lat + 0.002] }
    },
    {
      type: 'Feature',
      properties: {
        name: `${cityName} City Museum & Cultural Center`,
        categories: ['entertainment.museum', 'tourism.sights'],
        city: cityName,
        formatted: `Museum Avenue, ${cityName}`,
        description: `Premier regional museum highlighting art, history, and cultural artifacts of ${cityName}.`,
        lon: lon - 0.004,
        lat: lat + 0.005
      },
      geometry: { type: 'Point', coordinates: [lon - 0.004, lat + 0.005] }
    },
    {
      type: 'Feature',
      properties: {
        name: `${cityName} Memorial Monument`,
        categories: ['heritage.monument', 'tourism.sights'],
        city: cityName,
        formatted: `Plaza of Heroes, ${cityName}`,
        description: `Notable landmark memorial honoring regional heritage and prominent historical figures.`,
        lon: lon + 0.007,
        lat: lat - 0.003
      },
      geometry: { type: 'Point', coordinates: [lon + 0.007, lat - 0.003] }
    },
    {
      type: 'Feature',
      properties: {
        name: `${cityName} Panoramic Viewpoint`,
        categories: ['tourism.attraction.viewpoint', 'natural', 'tourism.sights'],
        city: cityName,
        formatted: `Hilltop Vista, ${cityName}`,
        description: `Elevated observation vista providing scenic 360-degree views across the city skyline and landscape.`,
        lon: lon - 0.006,
        lat: lat - 0.006
      },
      geometry: { type: 'Point', coordinates: [lon - 0.006, lat - 0.006] }
    },
    {
      type: 'Feature',
      properties: {
        name: `${cityName} Botanical Gardens & Promenade`,
        categories: ['tourism.sights', 'natural', 'leisure.park'],
        city: cityName,
        formatted: `Garden Way, ${cityName}`,
        description: `Lush nature sanctuary with landscaped walking trails, native flora, and peaceful water fountains.`,
        lon: lon + 0.008,
        lat: lat + 0.007
      },
      geometry: { type: 'Point', coordinates: [lon + 0.008, lat + 0.007] }
    }
  ];

  return {
    type: 'FeatureCollection',
    features: baseFeatures
  };
}
