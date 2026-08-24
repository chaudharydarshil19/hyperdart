/**
 * Tourism Explorer Component - TypeScript Definitions
 * HyperDart Hackathon Specification
 */

export interface GeoCoordinates {
  lat: number;
  long: number;
  city: string;
  state?: string;
  country?: string;
  countryCode?: string;
  tz?: string;
  district?: string | null;
  stateAbb?: string;
  stateCode?: string;
  countryQID?: string;
  districtCode?: string;
}

export interface EntityInfo {
  geo?: GeoCoordinates;
  manual?: number;
  labelSource?: string;
}

export interface SearchEntity {
  word: string;
  wgID?: number;
  wgName?: string;
  collectionName?: string;
  collectionType?: string; // e.g. "HD_LOCATION"
  wgUGC?: number;
  templateID?: number;
  entityInfo?: EntityInfo;
  compInfo?: any;
  entityType?: string; // e.g. "LOCATION"
  sourceID?: string;
  IDs?: {
    wikiQID?: string;
    TPcityID?: number;
    geonameID?: number;
  };
  componentName?: string;
  componentID?: number;
  info?: {
    Type?: string;
  };
  description?: string;
  qualifierReqd?: number;
  priority?: number;
  isEnabled?: number;
  keywordRequired?: number;
  primaryText?: string;
  relevanceScore?: number;
  sourceValue?: number;
  index?: number;
  primaryID?: string;
}

export interface KeywordItem {
  word: string;
  description?: string;
}

export interface UserLocation {
  position?: {
    coords?: {
      latitude: number;
      longitude: number;
    };
    city?: string;
    country?: string;
    countryCode?: string;
    place?: string;
    timezone?: string[];
  };
  source?: string;
  time?: number;
}

export interface SearchData {
  component?: string;
  componentID?: number;
  componentPrimaryName?: string;
  templateID?: number;
  entities?: SearchEntity[];
  query?: string;
  componentEnabled?: boolean;
  keyword?: KeywordItem[];
  compInfo?: any;
  queryTerm?: string;
  disambiguationType?: number;
  userLocation?: UserLocation;
  ugc?: boolean;
  time?: string;
  qualifierReqd?: boolean;
  genericQuery?: string;
  unambiguous?: boolean;
  unresolvedQuery?: string;
  queryRegex?: string;
  explain?: {
    tC?: number;
    uC?: number;
    tW?: number;
    uW?: number;
    pR?: number;
  };
  wgUGC?: boolean;
  quickView?: number;
  suggestedPlace?: string;
  _processedQuery?: string;
  _disambiguationType?: number;
  componentType?: string;
}

/**
 * Geoapify Places API GeoJSON Types
 */
export interface GeoapifyFeatureProperties {
  name?: string;
  categories: string[];
  city?: string;
  formatted?: string;
  description?: string;
  lon: number;
  lat: number;
  address_line1?: string;
  address_line2?: string;
  place_id?: string;
  distance?: number;
  suburb?: string;
  postcode?: string;
  state?: string;
  country?: string;
  country_code?: string;
  website?: string;
  wiki_and_media?: {
    image?: string;
    wikipedia?: string;
  };
  datasource?: {
    sourcename?: string;
    attribution?: string;
  };
}

export interface GeoapifyGeometry {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

export interface GeoapifyFeature {
  type: "Feature";
  properties: GeoapifyFeatureProperties;
  geometry: GeoapifyGeometry;
}

export interface GeoapifyResponse {
  type: "FeatureCollection";
  features: GeoapifyFeature[];
}

/**
 * Clean UI Attraction Model
 */
export type AttractionCategoryType = 
  | 'sights'
  | 'landmark'
  | 'museum'
  | 'monument'
  | 'historical'
  | 'viewpoint'
  | 'other';

export interface AttractionItem {
  id: string;
  name: string;
  category: string;
  categoryType: AttractionCategoryType;
  rawCategories: string[];
  lat: number;
  lon: number;
  description?: string;
  formattedAddress?: string;
  city?: string;
  distanceMeters?: number;
  website?: string;
}

export interface TourismExplorerProps {
  searchData: SearchData;
  apiKey?: string;
  onSelectAttraction?: (attraction: AttractionItem) => void;
  className?: string;
}
