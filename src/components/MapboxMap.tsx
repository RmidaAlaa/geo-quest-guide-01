import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface MapboxMapProps {
  accessToken: string;
  onMapLoad?: (map: mapboxgl.Map) => void;
  mapStyle?: string;
  viewMode?: '2d' | '3d';
}

const MapboxMap = ({ accessToken, onMapLoad, mapStyle = 'mapbox://styles/mapbox/standard', viewMode = '3d' }: MapboxMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Handle view mode changes
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    if (viewMode === '2d') {
      map.current.setProjection('mercator');
      map.current.easeTo({
        pitch: 0,
        bearing: 0,
        duration: 1000
      });
    } else {
      map.current.setProjection('globe');
      map.current.easeTo({
        pitch: 45,
        duration: 1000
      });
    }
  }, [viewMode, mapLoaded]);

  useEffect(() => {
    if (!mapContainer.current || !accessToken) return;
    
    if (map.current) {
      map.current.setStyle(mapStyle);
      return;
    }

    mapboxgl.accessToken = accessToken;
    
    const is3D = viewMode === '3d';
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyle,
      projection: is3D ? 'globe' : 'mercator',
      center: [30, 15],
      zoom: 1.5,
      pitch: is3D ? 45 : 0,
      bearing: 0,
      antialias: true,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    map.current.on('style.load', () => {
      if (!map.current) return;
      
      if (viewMode === '3d') {
        map.current.setFog({});
      }

      setMapLoaded(true);
      if (onMapLoad && map.current) {
        onMapLoad(map.current);
      }
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [accessToken, onMapLoad, mapStyle]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0 rounded-xl" />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading 3D map...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapboxMap;
