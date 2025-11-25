import React, { useEffect, useRef, useState } from 'react';
import GlobeT, { GlobeMethods } from 'react-globe.gl';
import { SelectedCountry, CountryInfo } from '../types';

interface GlobeProps {
  countries: any;
  onCountrySelect: (country: SelectedCountry) => void;
  capitalMarker: CountryInfo | null;
}

const Globe: React.FC<GlobeProps> = ({ countries, onCountrySelect, capitalMarker }) => {
  const globeEl = useRef<GlobeMethods | undefined>(undefined);
  const [hoverD, setHoverD] = useState<object | null>(null);
  const [width, setWidth] = useState(window.innerWidth);
  const [height, setHeight] = useState(window.innerHeight);

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
      setHeight(window.innerHeight);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Configure globe appearance
  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
      globeEl.current.pointOfView({ altitude: 2.5 }, 2000);
    }
  }, []);

  // Stop rotation when looking at a marker or country
  useEffect(() => {
    if (capitalMarker && globeEl.current) {
        globeEl.current.controls().autoRotate = false;
        globeEl.current.pointOfView({ 
            lat: capitalMarker.capitalLat, 
            lng: capitalMarker.capitalLng, 
            altitude: 1.5 
        }, 1000);
    }
  }, [capitalMarker]);

  const handlePolygonClick = (d: any) => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = false;
    }

    const isoCode = d.properties.ISO_A2 !== "-99" ? d.properties.ISO_A2 : d.properties.ISO_A3;
    
    onCountrySelect({
      name: d.properties.ADMIN,
      isoCode: isoCode,
      lat: 0, 
      lng: 0 
    });
  };

  // Prepare HTML elements data (Capital Marker)
  const markers = capitalMarker ? [capitalMarker] : [];

  return (
    <GlobeT
      ref={globeEl}
      width={width}
      height={height}
      globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
      bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
      backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
      
      polygonsData={countries.features}
      polygonAltitude={d => d === hoverD ? 0.12 : 0.06}
      polygonCapColor={d => d === hoverD ? 'rgba(59, 130, 246, 0.4)' : 'rgba(200, 200, 200, 0.05)'}
      polygonSideColor={() => 'rgba(255, 255, 255, 0.1)'}
      polygonStrokeColor={() => '#111'}
      polygonLabel={({ properties: d }: any) => `
        <div style="background: rgba(0,0,0,0.8); color: white; border-radius: 4px; padding: 4px 8px; font-family: sans-serif;">
          <b>${d.ADMIN}</b>
        </div>
      `}
      onPolygonHover={setHoverD}
      onPolygonClick={handlePolygonClick}
      
      htmlElementsData={markers}
      htmlLat={(d: any) => d.capitalLat}
      htmlLng={(d: any) => d.capitalLng}
      htmlElement={(d: any) => {
        const el = document.createElement('div');
        el.innerHTML = `
          <div class="flex flex-col items-center animate-bounce">
            <div class="bg-white text-gray-900 text-xs font-bold px-2 py-1 rounded shadow mb-1 whitespace-nowrap">
              ${d.capital}
            </div>
            <div class="text-red-500 text-2xl drop-shadow-md">
              <i class="fas fa-map-marker-alt"></i>
            </div>
          </div>
        `;
        return el;
      }}
      
      atmosphereColor="#3a228a"
      atmosphereAltitude={0.2}
    />
  );
};

export default Globe;