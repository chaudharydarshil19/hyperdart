import type { SearchData } from '../types';

export const SAMPLE_SEARCH_DATASETS: Record<string, SearchData> = {
  nyc: {
    component: "@hyperdart/tourismexplorer",
    componentID: 0,
    componentPrimaryName: "",
    templateID: 0,
    entities: [
      {
        word: "NYC",
        wgID: 1000,
        wgName: "CITIES",
        collectionName: "CITIES",
        collectionType: "HD_LOCATION",
        wgUGC: 0,
        templateID: 0,
        entityInfo: {
          geo: {
            tz: "America/New_York",
            lat: 40.71427,
            city: "New York City",
            long: -74.00597,
            state: "New York",
            country: "United States",
            district: null,
            stateAbb: "NY",
            stateCode: "US.NY",
            countryQID: "Q30",
            countryCode: "US",
            districtCode: ""
          },
          manual: 1,
          labelSource: "wiki"
        },
        compInfo: null,
        entityType: "LOCATION",
        sourceID: "5128581",
        IDs: {
          wikiQID: "Q60",
          TPcityID: 20857,
          geonameID: 5128581
        },
        componentName: "@hyperdart/tourismexplorer",
        componentID: 0,
        info: {
          Type: "cities"
        },
        description: "largest city in the United States",
        qualifierReqd: 0,
        priority: 3,
        isEnabled: 1,
        keywordRequired: 0,
        primaryText: "",
        relevanceScore: 100,
        sourceValue: 9454995,
        index: 23,
        primaryID: "5128581"
      }
    ],
    query: "Tourist attractions in NYC",
    componentEnabled: true,
    keyword: [
      {
        word: "tourist attractions",
        description: ""
      }
    ],
    compInfo: null,
    queryTerm: "tourist attractions in nyc",
    disambiguationType: 3,
    userLocation: {
      position: {
        coords: {
          latitude: 26.4631,
          longitude: 80.3479
        },
        city: "Kanpur",
        country: "India",
        countryCode: "IN",
        place: "Uttar Pradesh",
        timezone: ["Asia/Kolkata"]
      },
      source: "ip",
      time: 1787225927054
    },
    ugc: false,
    time: "2026-08-21T11:11:30.364Z",
    qualifierReqd: false,
    genericQuery: "tourist attractions in HD_LOCATION__CITIES",
    unambiguous: true,
    unresolvedQuery: "",
    queryRegex: "tourist\\s+attractions?\\s+(in|near)\\s+HD_LOCATION__([^\\s]+)(__\\w+)?.*",
    _processedQuery: "tourist attractions in nyc",
    _disambiguationType: 3,
    componentType: "internal"
  },
  paris: {
    component: "@hyperdart/tourismexplorer",
    entities: [
      {
        word: "Paris",
        collectionType: "HD_LOCATION",
        entityInfo: {
          geo: {
            lat: 48.8566,
            long: 2.3522,
            city: "Paris",
            country: "France",
            countryCode: "FR",
            tz: "Europe/Paris"
          }
        },
        entityType: "LOCATION"
      }
    ],
    query: "Things to do in Paris",
    queryTerm: "things to do in paris"
  },
  kyoto: {
    component: "@hyperdart/tourismexplorer",
    entities: [
      {
        word: "Kyoto",
        collectionType: "HD_LOCATION",
        entityInfo: {
          geo: {
            lat: 35.0116,
            long: 135.7681,
            city: "Kyoto",
            country: "Japan",
            countryCode: "JP",
            tz: "Asia/Tokyo"
          }
        },
        entityType: "LOCATION"
      }
    ],
    query: "Places to visit in Kyoto",
    queryTerm: "places to visit in kyoto"
  },
  rome: {
    component: "@hyperdart/tourismexplorer",
    entities: [
      {
        word: "Rome",
        collectionType: "HD_LOCATION",
        entityInfo: {
          geo: {
            lat: 41.9028,
            long: 12.4964,
            city: "Rome",
            country: "Italy",
            countryCode: "IT",
            tz: "Europe/Rome"
          }
        },
        entityType: "LOCATION"
      }
    ],
    query: "Landmarks in Rome",
    queryTerm: "landmarks in rome"
  },
  london: {
    component: "@hyperdart/tourismexplorer",
    entities: [
      {
        word: "London",
        collectionType: "HD_LOCATION",
        entityInfo: {
          geo: {
            lat: 51.5074,
            long: -0.1278,
            city: "London",
            country: "United Kingdom",
            countryCode: "GB",
            tz: "Europe/London"
          }
        },
        entityType: "LOCATION"
      }
    ],
    query: "Points of interest in London",
    queryTerm: "points of interest in london"
  },
  tokyo: {
    component: "@hyperdart/tourismexplorer",
    entities: [
      {
        word: "Tokyo",
        collectionType: "HD_LOCATION",
        entityInfo: {
          geo: {
            lat: 35.6762,
            long: 139.6503,
            city: "Tokyo",
            country: "Japan",
            countryCode: "JP",
            tz: "Asia/Tokyo"
          }
        },
        entityType: "LOCATION"
      }
    ],
    query: "Sights near Tokyo",
    queryTerm: "sights near tokyo"
  }
};
