import React, { useEffect, useState, useMemo } from 'react';
import {
  MapPin,
  Compass,
  Landmark,
  Building,
  Eye,
  Camera,
  Navigation,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  Sparkles,
  Layers,
  Map as MapIcon,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import type {
  AttractionItem,
  TourismExplorerProps,
  AttractionCategoryType
} from '../types';
import { determineGeoapifyCategory } from '../utils/categoryMapper';
import { fetchTourismPlaces } from '../services/geoapify';
import './TourismExplorer.css';

export const TourismExplorer: React.FC<TourismExplorerProps> = ({
  searchData,
  apiKey = '',
  onSelectAttraction,
  className = ''
}) => {
  const [attractions, setAttractions] = useState<AttractionItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [selectedAttraction, setSelectedAttraction] = useState<AttractionItem | null>(null);
  const [usedMockData, setUsedMockData] = useState<boolean>(false);

  // Extract location entity from searchData prop
  const entity = searchData?.entities?.[0];
  const geo = entity?.entityInfo?.geo;
  const cityName = geo?.city || entity?.word || 'Selected Destination';
  const stateOrCountry = geo?.state || geo?.country || '';
  const lat = geo?.lat ?? searchData?.userLocation?.position?.coords?.latitude;
  const lon = geo?.long ?? searchData?.userLocation?.position?.coords?.longitude;
  const userQuery = searchData?.query || searchData?.queryTerm || 'Tourist attractions';

  // Determine Geoapify category from natural language query
  const queryCategoryParam = useMemo(() => {
    return determineGeoapifyCategory(userQuery);
  }, [userQuery]);

  // Load attractions when location coordinates or query changes
  const loadAttractions = async () => {
    if (lat === undefined || lon === undefined || isNaN(lat) || isNaN(lon)) {
      setError('City coordinates could not be resolved from searchData.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchTourismPlaces(
        lat,
        lon,
        queryCategoryParam,
        apiKey,
        cityName
      );
      setAttractions(result.attractions);
      setUsedMockData(result.usedMock);
      if (result.attractions.length > 0) {
        setSelectedAttraction(result.attractions[0]);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to retrieve tourism sights.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttractions();
  }, [lat, lon, queryCategoryParam, apiKey]);

  // Category filtering on client side
  const availableCategories = useMemo(() => {
    const cats = new Set<string>();
    attractions.forEach((a) => cats.add(a.categoryType));
    return Array.from(cats);
  }, [attractions]);

  const filteredAttractions = useMemo(() => {
    if (activeCategoryFilter === 'all') return attractions;
    return attractions.filter((a) => a.categoryType === activeCategoryFilter);
  }, [attractions, activeCategoryFilter]);

  const handleCopyCoords = (latVal: number, lonVal: number, id: string) => {
    navigator.clipboard.writeText(`${latVal.toFixed(5)}, ${lonVal.toFixed(5)}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCategoryIcon = (type: AttractionCategoryType) => {
    switch (type) {
      case 'museum':
        return <Building size={14} className="cat-icon" />;
      case 'monument':
        return <Landmark size={14} className="cat-icon" />;
      case 'historical':
        return <Sparkles size={14} className="cat-icon" />;
      case 'viewpoint':
        return <Eye size={14} className="cat-icon" />;
      case 'landmark':
        return <Camera size={14} className="cat-icon" />;
      case 'sights':
      default:
        return <Compass size={14} className="cat-icon" />;
    }
  };

  return (
    <div className={`tourism-explorer-root ${className}`}>
      {/* Component Header Bar */}
      <header className="te-header">
        <div className="te-header-title-area">
          <div className="te-badge">
            <Compass size={14} className="te-spin-hover" />
            <span>HyperDart Tourism Explorer</span>
          </div>
          <h2 className="te-city-heading">
            Things to Discover in <span className="te-highlight">{cityName}</span>
            {stateOrCountry && <span className="te-sub-country">, {stateOrCountry}</span>}
          </h2>
          <div className="te-meta-row">
            <span className="te-meta-pill">
              <Search size={12} /> &ldquo;{userQuery}&rdquo;
            </span>
            {lat !== undefined && lon !== undefined && (
              <span className="te-meta-pill te-coords-pill">
                <MapPin size={12} /> {lat.toFixed(4)}° N, {lon.toFixed(4)}° W (5km search radius)
              </span>
            )}
            <span className="te-meta-pill te-category-target">
              <Filter size={12} /> API Category: <code>{queryCategoryParam}</code>
            </span>
            {usedMockData && (
              <span className="te-meta-pill te-mock-tag" title="Simulated Geoapify response matching exact schema">
                Demo Dataset
              </span>
            )}
          </div>
        </div>

        {/* Action controls */}
        <div className="te-header-controls">
          <div className="te-view-switcher">
            <button
              className={`te-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <Layers size={16} />
              <span>Grid</span>
            </button>
            <button
              className={`te-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <Navigation size={16} />
              <span>List</span>
            </button>
            <button
              className={`te-view-btn ${viewMode === 'map' ? 'active' : ''}`}
              onClick={() => setViewMode('map')}
              title="Map Overview"
            >
              <MapIcon size={16} />
              <span>Map</span>
            </button>
          </div>

          <button
            className="te-refresh-btn"
            onClick={loadAttractions}
            disabled={loading}
            title="Refresh sights"
          >
            <RefreshCw size={15} className={loading ? 'te-spinning' : ''} />
          </button>
        </div>
      </header>

      {/* Category Filter Pills */}
      {!loading && !error && attractions.length > 0 && (
        <div className="te-category-filter-bar">
          <button
            className={`te-filter-chip ${activeCategoryFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategoryFilter('all')}
          >
            All Sights ({attractions.length})
          </button>
          {availableCategories.map((catType) => {
            const count = attractions.filter((a) => a.categoryType === catType).length;
            const label = catType.charAt(0).toUpperCase() + catType.slice(1);
            return (
              <button
                key={catType}
                className={`te-filter-chip ${activeCategoryFilter === catType ? 'active' : ''}`}
                onClick={() => setActiveCategoryFilter(catType)}
              >
                {getCategoryIcon(catType as AttractionCategoryType)}
                {label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="te-skeleton-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="te-skeleton-card">
              <div className="te-skeleton-line te-sk-badge"></div>
              <div className="te-skeleton-line te-sk-title"></div>
              <div className="te-skeleton-line te-sk-desc"></div>
              <div className="te-skeleton-line te-sk-desc te-sk-short"></div>
              <div className="te-skeleton-line te-sk-foot"></div>
            </div>
          ))}
        </div>
      )}

      {/* Error View */}
      {!loading && error && (
        <div className="te-state-box te-error-box">
          <AlertCircle size={40} className="te-error-icon" />
          <h3>Unable to Load Attractions</h3>
          <p>{error}</p>
          <button className="te-btn-primary" onClick={loadAttractions}>
            <RefreshCw size={14} /> Try Again
          </button>
        </div>
      )}

      {/* Empty State ("No suitable attractions found") */}
      {!loading && !error && filteredAttractions.length === 0 && (
        <div className="te-state-box te-empty-box">
          <Compass size={44} className="te-empty-icon" />
          <h3>No suitable attractions found</h3>
          <p>
            We couldn&apos;t find tourist attractions matching your current filter in{' '}
            <strong>{cityName}</strong>.
          </p>
          {activeCategoryFilter !== 'all' && (
            <button
              className="te-btn-secondary"
              onClick={() => setActiveCategoryFilter('all')}
            >
              Reset Category Filter
            </button>
          )}
        </div>
      )}

      {/* Grid & List View */}
      {!loading && !error && filteredAttractions.length > 0 && viewMode !== 'map' && (
        <div className={`te-attractions-container te-${viewMode}-mode`}>
          {filteredAttractions.map((place) => {
            const hasDescription = Boolean(place.description && place.description.trim().length > 0);
            const isSelected = selectedAttraction?.id === place.id;

            return (
              <article
                key={place.id}
                className={`te-place-card ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedAttraction(place);
                  onSelectAttraction?.(place);
                }}
              >
                <div className="te-place-card-top">
                  <div className={`te-cat-badge te-cat-${place.categoryType}`}>
                    {getCategoryIcon(place.categoryType)}
                    <span>{place.category}</span>
                  </div>

                  <button
                    className="te-copy-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyCoords(place.lat, place.lon, place.id);
                    }}
                    title="Copy GPS coordinates"
                  >
                    {copiedId === place.id ? (
                      <span className="te-copied-label">
                        <Check size={12} /> Copied
                      </span>
                    ) : (
                      <Copy size={13} />
                    )}
                  </button>
                </div>

                <h3 className="te-place-name" title={place.name}>
                  {place.name}
                </h3>

                {/* Short description: only rendered if available (never empty per spec) */}
                {hasDescription && (
                  <p className="te-place-description">{place.description}</p>
                )}

                {place.formattedAddress && (
                  <div className="te-place-address" title={place.formattedAddress}>
                    <MapPin size={13} className="te-addr-icon" />
                    <span>{place.formattedAddress}</span>
                  </div>
                )}

                <div className="te-place-footer">
                  <div className="te-coords-tag">
                    <code>
                      {place.lat.toFixed(4)}, {place.lon.toFixed(4)}
                    </code>
                  </div>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="te-map-link"
                    onClick={(e) => e.stopPropagation()}
                    title="Open in Google Maps"
                  >
                    <span>View Map</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Interactive Map Overview View */}
      {!loading && !error && filteredAttractions.length > 0 && viewMode === 'map' && (
        <div className="te-map-view-wrapper">
          <div className="te-map-sidebar">
            <h4 className="te-map-sidebar-title">
              Attractions in {cityName} ({filteredAttractions.length})
            </h4>
            <div className="te-map-sidebar-list">
              {filteredAttractions.map((place) => (
                <div
                  key={place.id}
                  className={`te-map-sidebar-item ${selectedAttraction?.id === place.id ? 'active' : ''}`}
                  onClick={() => setSelectedAttraction(place)}
                >
                  <div className="te-sidebar-item-header">
                    <span className={`te-dot te-dot-${place.categoryType}`}></span>
                    <span className="te-sidebar-name">{place.name}</span>
                  </div>
                  <span className="te-sidebar-cat">{place.category}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="te-map-display-panel">
            {selectedAttraction ? (
              <div className="te-map-detail-card">
                <div className="te-map-embed-container">
                  {/* Embedded OpenStreetMap Preview */}
                  <iframe
                    title="Place Location"
                    className="te-map-iframe"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedAttraction.lon - 0.01}%2C${selectedAttraction.lat - 0.008}%2C${selectedAttraction.lon + 0.01}%2C${selectedAttraction.lat + 0.008}&layer=mapnik&marker=${selectedAttraction.lat}%2C${selectedAttraction.lon}`}
                  />
                </div>
                <div className="te-map-detail-info">
                  <div className="te-detail-top">
                    <div className={`te-cat-badge te-cat-${selectedAttraction.categoryType}`}>
                      {getCategoryIcon(selectedAttraction.categoryType)}
                      <span>{selectedAttraction.category}</span>
                    </div>
                    <span className="te-detail-coords">
                      {selectedAttraction.lat.toFixed(5)}, {selectedAttraction.lon.toFixed(5)}
                    </span>
                  </div>
                  <h3 className="te-detail-title">{selectedAttraction.name}</h3>
                  {selectedAttraction.description && (
                    <p className="te-detail-desc">{selectedAttraction.description}</p>
                  )}
                  {selectedAttraction.formattedAddress && (
                    <p className="te-detail-addr">
                      <MapPin size={13} /> {selectedAttraction.formattedAddress}
                    </p>
                  )}
                  <div className="te-detail-actions">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${selectedAttraction.lat},${selectedAttraction.lon}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="te-btn-primary"
                    >
                      <Navigation size={14} /> Open Directions
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="te-map-placeholder">Select an attraction to view on map</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TourismExplorer;
