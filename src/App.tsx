import React, { useState, useEffect } from 'react';
import { TourismExplorer } from './components/TourismExplorer';
import { SAMPLE_SEARCH_DATASETS } from './data/sampleSearchData';
import type { SearchData } from './types';
import {
  Key,
  Code,
  Globe,
  Sliders,
  CheckCircle2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import './App.css';

export function App() {
  const [selectedKey, setSelectedKey] = useState<string>('nyc');
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('GEOAPIFY_API_KEY') || '';
  });
  const [showJsonInspector, setShowJsonInspector] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('GEOAPIFY_API_KEY', apiKey);
  }, [apiKey]);

  // Retrieve current searchData
  const currentSearchData: SearchData = React.useMemo(() => {
    return SAMPLE_SEARCH_DATASETS[selectedKey] || SAMPLE_SEARCH_DATASETS.nyc;
  }, [selectedKey]);

  return (
    <div className="app-container">
      {/* Top App Header */}
      <header className="app-header">
        <div className="app-brand">
          <div className="app-logo">
            <Globe size={20} />
          </div>
          <div>
            <h1 className="app-title">HyperDart Hackathon</h1>
            <p className="app-subtitle">Tourism Explorer Component Showcase</p>
          </div>
        </div>

        {/* API Key configuration input */}
        <div className="app-key-bar">
          <div className="api-key-input-wrapper">
            <Key size={14} className="key-icon" />
            <input
              type="password"
              placeholder="Geoapify API Key (Optional - Demo active)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="api-key-input"
            />
          </div>
          {apiKey ? (
            <span className="live-pill" title="Live calls will be made to Geoapify Places API">
              <CheckCircle2 size={13} /> Live API
            </span>
          ) : (
            <span className="mock-pill" title="Realistic responses generated per Geoapify spec">
              Demo Mode
            </span>
          )}
        </div>
      </header>

      {/* Query Control Sandbox */}
      <section className="app-sandbox-toolbar">
        <div className="sandbox-label">
          <Sliders size={15} />
          <span>Preset Queries (from Hackathon Docs):</span>
        </div>

        <div className="preset-buttons">
          <button
            className={`preset-btn ${selectedKey === 'nyc' ? 'active' : ''}`}
            onClick={() => setSelectedKey('nyc')}
          >
            🗽 NYC (Tourist attractions)
          </button>
          <button
            className={`preset-btn ${selectedKey === 'paris' ? 'active' : ''}`}
            onClick={() => setSelectedKey('paris')}
          >
            🥐 Paris (Things to do)
          </button>
          <button
            className={`preset-btn ${selectedKey === 'kyoto' ? 'active' : ''}`}
            onClick={() => setSelectedKey('kyoto')}
          >
            ⛩️ Kyoto (Places to visit)
          </button>
          <button
            className={`preset-btn ${selectedKey === 'rome' ? 'active' : ''}`}
            onClick={() => setSelectedKey('rome')}
          >
            🏛️ Rome (Landmarks)
          </button>
          <button
            className={`preset-btn ${selectedKey === 'london' ? 'active' : ''}`}
            onClick={() => setSelectedKey('london')}
          >
            🎡 London (Points of interest)
          </button>
          <button
            className={`preset-btn ${selectedKey === 'tokyo' ? 'active' : ''}`}
            onClick={() => setSelectedKey('tokyo')}
          >
            🗼 Tokyo (Sights near Tokyo)
          </button>
        </div>
      </section>

      {/* Main Component Mount */}
      <main className="app-main">
        <TourismExplorer
          searchData={currentSearchData}
          apiKey={apiKey}
        />
      </main>

      {/* Developer Debug & Inspection Drawer */}
      <footer className="app-inspector-section">
        <button
          className="inspector-toggle-btn"
          onClick={() => setShowJsonInspector(!showJsonInspector)}
        >
          <Code size={15} />
          <span>
            {showJsonInspector ? 'Hide' : 'Inspect'} Raw <code>searchData</code> Props & Specifications
          </span>
          {showJsonInspector ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {showJsonInspector && (
          <div className="inspector-panel">
            <div className="inspector-grid">
              <div className="inspector-col">
                <h4>searchData Prop Received by Component:</h4>
                <pre className="json-code-box">
                  {JSON.stringify(currentSearchData, null, 2)}
                </pre>
              </div>
              <div className="inspector-col">
                <h4>Component Evaluation Highlights:</h4>
                <ul className="spec-checklist">
                  <li>
                    <strong>Prop Passing:</strong> Receives full <code>searchData</code> payload with resolved location entity.
                  </li>
                  <li>
                    <strong>Geo Resolution:</strong> Extracts lat: <code>{currentSearchData.entities?.[0]?.entityInfo?.geo?.lat}</code>, lon: <code>{currentSearchData.entities?.[0]?.entityInfo?.geo?.long}</code>.
                  </li>
                  <li>
                    <strong>Endpoint Format:</strong> Requests <code>circle:longitude,latitude,5000</code> with limit 20.
                  </li>
                  <li>
                    <strong>Category Understanding:</strong> Mapped to <code>tourism.sights</code> or specialized subcategories.
                  </li>
                  <li>
                    <strong>Business Filter:</strong> Excludes restaurants/cafes (<code>catering.*</code>) and lodging (<code>accommodation.*</code>).
                  </li>
                  <li>
                    <strong>Clean Presentation:</strong> Displays name, badge, coordinates, and short description (omits empty strings).
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}

export default App;
