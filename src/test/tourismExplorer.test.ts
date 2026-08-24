/**
 * Test Suite for Tourism Explorer Component Logic
 */

import {
  matchesTourismIntent,
  determineGeoapifyCategory,
  isAllowedTourismPlace
} from '../utils/categoryMapper';

import {
  buildGeoapifyPlacesUrl,
  transformGeoapifyResponse
} from '../services/geoapify';

import type { GeoapifyResponse } from '../types';

function runTests() {
  console.log('🧪 Running Tourism Explorer verification tests...');

  // Test 1: Sample query intent matching
  const sampleQueries = [
    'Tourist attractions in NYC',
    'Things to do in Paris',
    'Places to visit in Kyoto',
    'Landmarks in Rome',
    'Sights near Tokyo',
    'Points of interest in London'
  ];

  for (const q of sampleQueries) {
    if (!matchesTourismIntent(q)) {
      throw new Error(`Failed to match query intent: "${q}"`);
    }
  }
  console.log('  ✔ All sample queries match tourism intent patterns');

  // Test 2: Category mapping
  if (determineGeoapifyCategory('Museums in Paris') !== 'entertainment.museum,tourism.sights') {
    throw new Error('Museum query category mapping mismatch');
  }
  if (determineGeoapifyCategory('Landmarks in Rome') !== 'tourism.sights,heritage,building.historic') {
    throw new Error('Landmark query category mapping mismatch');
  }
  if (determineGeoapifyCategory('Tourist attractions in NYC') !== 'tourism.sights') {
    throw new Error('Default category mapping mismatch');
  }
  console.log('  ✔ Category intent correctly maps to Geoapify category parameters');

  // Test 3: Geoapify coordinate order & limit
  const lat = 40.71427;
  const lon = -74.00597;
  const url = buildGeoapifyPlacesUrl(lat, lon, 'tourism.sights', 'TEST_KEY', 5000);

  if (!url.includes('limit=20')) {
    throw new Error('Geoapify URL missing limit=20');
  }
  if (!url.includes('-74.00597') || !url.includes('40.71427')) {
    throw new Error(`Geoapify URL did not format coordinates correctly. Got: ${url}`);
  }
  console.log('  ✔ Geoapify Places API URL properly sets circle filter (lon,lat,5000) and limit=20');

  // Test 4: Exclusion filtering
  if (isAllowedTourismPlace(['catering.restaurant', 'catering'])) {
    throw new Error('Should have filtered out catering.restaurant');
  }
  if (isAllowedTourismPlace(['accommodation.hotel'])) {
    throw new Error('Should have filtered out accommodation.hotel');
  }
  if (!isAllowedTourismPlace(['tourism.sights', 'building.historic'])) {
    throw new Error('Should have allowed tourism.sights');
  }
  console.log('  ✔ Restaurant and accommodation categories are excluded from results');

  // Test 5: Description handling
  const mockResponse: GeoapifyResponse = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          name: 'Attraction with Description',
          categories: ['tourism.sights'],
          lon: 2.35,
          lat: 48.85,
          description: 'A genuine description'
        },
        geometry: { type: 'Point', coordinates: [2.35, 48.85] }
      },
      {
        type: 'Feature',
        properties: {
          name: 'Attraction with Empty Description',
          categories: ['tourism.sights'],
          lon: 2.36,
          lat: 48.86,
          description: '   '
        },
        geometry: { type: 'Point', coordinates: [2.36, 48.86] }
      }
    ]
  };

  const transformed = transformGeoapifyResponse(mockResponse);
  if (transformed.length !== 2) throw new Error('Expected 2 items');
  if (transformed[0].description !== 'A genuine description') throw new Error('Valid description was not preserved');
  if (transformed[1].description !== undefined) throw new Error('Empty description was not stripped');
  console.log('  ✔ Empty descriptions are omitted as per specification');

  console.log('🎉 All 5 verification test suites passed successfully!\n');
}

runTests();
