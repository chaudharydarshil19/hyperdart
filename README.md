# Tourism Explorer Component (`@hyperdart/tourismexplorer`)

A production-ready React / TypeScript component for the **HyperDart Hackathon**, built strictly according to the **Tourism Explorer Component Documentation & Problem Statement**.

---

## 🌟 Key Features & Requirements Compliance

1. **`searchData` Prop Ingestion**:
   - Ingests the full `searchData` object provided by HyperDart search platform's NER layer.
   - Accurately extracts city name, geographical coordinates (`lat`, `long`), query term, and disambiguation details.
2. **Geoapify Places API Integration**:
   - Query endpoint: `https://api.geoapify.com/v2/places`
   - Proximity filter: `circle:{longitude},{latitude},5000` (5000m radius around city coordinates, strictly respecting `longitude,latitude` order).
   - Results limit: `limit=20` (maximum 20 places per request).
   - Supports live Geoapify API Key configuration with fallback demo dataset matching GeoJSON schema.
3. **Query Understanding & Category Mapping**:
   - Understands intent and maps user queries to Geoapify category parameters:
     - **Museums / Art / Galleries**: `entertainment.museum,tourism.sights`
     - **Landmarks / Famous Places**: `tourism.sights,heritage,building.historic`
     - **Monuments / Statues**: `heritage.monument,tourism.sights`
     - **Historical Sites / Castles / Palaces / Temples**: `heritage.historic_place,heritage,building.historic,tourism.sights`
     - **Viewpoints / Scenic Spots / Nature**: `tourism.attraction.viewpoint,natural,tourism.sights`
     - **Default / Broad Intent (e.g. 'things to do', 'tourist attractions')**: `tourism.sights`
4. **Strict Scope & Exclusion Filtering**:
   - Filters out non-tourism businesses such as restaurants, cafes, fast food, bars (`catering.*`), hotels and lodging (`accommodation.*`), and retail supermarkets (`commercial.*`).
5. **Polished Presentation**:
   - Attraction Name (`properties.name` / formatted address fallback).
   - Category Badge with icon (Museum, Landmark, Monument, Historical Site, Viewpoint, Sight).
   - Clean Coordinates display with One-Click Clipboard Copy (`lat, lon`).
   - Short description (omitted completely if empty/null/whitespace).
   - Formatted address and Google Maps directions link.
   - Interactive views: **Grid View**, **Compact List View**, and **Interactive Map View** (with OpenStreetMap preview).
   - Loading skeletons and clean empty state handling (*"No suitable attractions found"*).

---

## 📁 Project Structure

```
tourism-explorer/
├── src/
│   ├── types/
│   │   └── index.ts                  # TypeScript definitions for searchData, Geoapify GeoJSON & Attractions
│   ├── utils/
│   │   └── categoryMapper.ts         # Regex patterns, keyword triggers, category mapping & exclusion filters
│   ├── services/
│   │   └── geoapify.ts               # Geoapify Places API client, URL builder & response transformer
│   ├── components/
│   │   ├── TourismExplorer.tsx       # Main Tourism Explorer React component
│   │   └── TourismExplorer.css       # Clean, modern responsive stylesheet
│   ├── data/
│   │   └── sampleSearchData.ts       # Sample searchData fixtures (NYC, Paris, Kyoto, Rome, London, Tokyo)
│   ├── test/
│   │   └── tourismExplorer.test.ts   # Automated verification test suite
│   ├── App.tsx                       # Interactive Showcase & Sandbox with inspection drawer
│   ├── App.css                       # Showcase styling
│   └── index.ts                      # Library export entrypoint
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Installation

```bash
cd C:\Users\net5\.gemini\antigravity\scratch\tourism-explorer
npm.cmd install
```

### 2. Development Server

```bash
npm.cmd run dev
```

### 3. Build for Production

```bash
npm.cmd run build
```

### 4. Run Automated Test Suite

```bash
npx.cmd tsx src/test/tourismExplorer.test.ts
```

---

## 💻 Usage Example

```tsx
import React from 'react';
import { TourismExplorer } from './components/TourismExplorer';
import type { SearchData } from './types';

function App() {
  const searchData: SearchData = {
    component: "@hyperdart/tourismexplorer",
    query: "Tourist attractions in NYC",
    entities: [
      {
        word: "NYC",
        collectionType: "HD_LOCATION",
        entityInfo: {
          geo: {
            lat: 40.71427,
            long: -74.00597,
            city: "New York City",
            country: "United States"
          }
        },
        entityType: "LOCATION"
      }
    ]
  };

  return (
    <TourismExplorer
      searchData={searchData}
      apiKey="YOUR_GEOAPIFY_API_KEY" // Optional: demo mode runs automatically if omitted
      onSelectAttraction={(place) => console.log('Selected place:', place)}
    />
  );
}
```
