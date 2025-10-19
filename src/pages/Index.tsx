import { useState, useCallback, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import * as Cesium from 'cesium';
import MapboxMap from '@/components/MapboxMap';
import CesiumMap from '@/components/CesiumMap';
import LocationSearch from '@/components/LocationSearch';
import DirectionsPanel from '@/components/DirectionsPanel';
import MapStyleSwitcher from '@/components/MapStyleSwitcher';
import MapTypeSwitcher from '@/components/MapTypeSwitcher';
import { toast } from 'sonner';

const Index = () => {
  const accessToken = 'pk.eyJ1Ijoicm1pZGFhYSIsImEiOiJjbWd3ejYwamYwenlpMm1xa3J4OHpmdjg2In0.tumEyRZ2iMmza0hxPxB7Cw';
  const [mapType, setMapType] = useState<'mapbox' | 'cesium'>('mapbox');
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [cesiumViewer, setCesiumViewer] = useState<Cesium.Viewer | null>(null);
  const [mapStyle, setMapStyle] = useState('mapbox://styles/mapbox/standard');
  const [isLoadingDirections, setIsLoadingDirections] = useState(false);
  const [directions, setDirections] = useState<any>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const routeLayerId = 'route-layer';

  const handleMapLoad = useCallback((loadedMap: mapboxgl.Map) => {
    setMap(loadedMap);
  }, []);

  const handleCesiumLoad = useCallback((viewer: Cesium.Viewer) => {
    setCesiumViewer(viewer);
  }, []);

  const clearMarkers = () => {
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];
  };

  const clearRoute = () => {
    if (map && map.getLayer(routeLayerId)) {
      map.removeLayer(routeLayerId);
      map.removeSource(routeLayerId);
    }
  };

  const geocodeLocation = async (query: string): Promise<[number, number] | null> => {
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${accessToken}`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        return data.features[0].center as [number, number];
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const handleLocationSearch = async (query: string) => {
    if (mapType === 'mapbox' && !map) return;
    if (mapType === 'cesium' && !cesiumViewer) return;

    const coordinates = await geocodeLocation(query);
    
    if (coordinates) {
      clearMarkers();
      clearRoute();
      setDirections(null);

      if (mapType === 'mapbox' && map) {
        const marker = new mapboxgl.Marker({ color: '#0EA5E9' })
          .setLngLat(coordinates)
          .setPopup(new mapboxgl.Popup().setHTML(`<div class="p-2"><strong>${query}</strong></div>`))
          .addTo(map);

        markersRef.current.push(marker);

        map.flyTo({
          center: coordinates,
          zoom: 14,
          pitch: 60,
          duration: 2000,
          essential: true
        });
      } else if (mapType === 'cesium' && cesiumViewer) {
        cesiumViewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(coordinates[0], coordinates[1]),
          point: {
            pixelSize: 10,
            color: Cesium.Color.fromCssColorString('#0EA5E9'),
          },
          label: {
            text: query,
            font: '14pt sans-serif',
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            outlineWidth: 2,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -9),
          },
        });

        cesiumViewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(coordinates[0], coordinates[1], 5000),
          duration: 2,
        });
      }

      toast.success('Location found!');
    } else {
      toast.error('Location not found. Try a different search.');
    }
  };

  const handleGetDirections = async (origin: string, destination: string) => {
    if (!map) return;

    setIsLoadingDirections(true);
    clearMarkers();
    clearRoute();
    setDirections(null);

    try {
      const originCoords = await geocodeLocation(origin);
      const destCoords = await geocodeLocation(destination);

      if (!originCoords || !destCoords) {
        toast.error('Could not find one or both locations');
        setIsLoadingDirections(false);
        return;
      }

      // Add markers for origin and destination
      const originMarker = new mapboxgl.Marker({ color: '#0EA5E9' })
        .setLngLat(originCoords)
        .setPopup(new mapboxgl.Popup().setHTML(`<div class="p-2"><strong>Origin</strong><br/>${origin}</div>`))
        .addTo(map);

      const destMarker = new mapboxgl.Marker({ color: '#14B8A6' })
        .setLngLat(destCoords)
        .setPopup(new mapboxgl.Popup().setHTML(`<div class="p-2"><strong>Destination</strong><br/>${destination}</div>`))
        .addTo(map);

      markersRef.current.push(originMarker, destMarker);

      // Get directions from Mapbox Directions API
      const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${originCoords[0]},${originCoords[1]};${destCoords[0]},${destCoords[1]}?geometries=geojson&steps=true&access_token=${accessToken}`;
      
      const response = await fetch(directionsUrl);
      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        setDirections(data);

        // Draw route on map
        const route = data.routes[0].geometry;
        
        if (map.getSource(routeLayerId)) {
          (map.getSource(routeLayerId) as mapboxgl.GeoJSONSource).setData({
            type: 'Feature',
            properties: {},
            geometry: route
          });
        } else {
          map.addSource(routeLayerId, {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: route
            }
          });

          map.addLayer({
            id: routeLayerId,
            type: 'line',
            source: routeLayerId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#0EA5E9',
              'line-width': 6,
              'line-opacity': 0.9,
              'line-blur': 1
            }
          });
        }

        // Fit map to show entire route
        const bounds = new mapboxgl.LngLatBounds();
        route.coordinates.forEach((coord: [number, number]) => {
          bounds.extend(coord);
        });
        
        map.fitBounds(bounds, {
          padding: 100,
          pitch: 45,
          duration: 2000
        });

        toast.success('Route calculated!');
      } else {
        toast.error('No route found');
      }
    } catch (error) {
      console.error('Directions error:', error);
      toast.error('Failed to get directions');
    } finally {
      setIsLoadingDirections(false);
    }
  };

  return (
    <div className="relative h-screen w-full bg-background">
      {mapType === 'mapbox' ? (
        <MapboxMap accessToken={accessToken} onMapLoad={handleMapLoad} mapStyle={mapStyle} />
      ) : (
        <CesiumMap onMapLoad={handleCesiumLoad} />
      )}
      
      <div className="absolute top-4 left-4 right-4 md:left-4 md:right-auto md:w-96 space-y-4 z-10">
        <LocationSearch onSearch={handleLocationSearch} />
        {mapType === 'mapbox' && (
          <DirectionsPanel 
            onGetDirections={handleGetDirections}
            directions={directions}
            isLoading={isLoadingDirections}
          />
        )}
      </div>

      <div className="absolute top-4 right-4 space-y-2 z-10">
        <MapTypeSwitcher 
          currentMap={mapType}
          onMapChange={setMapType}
        />
        {mapType === 'mapbox' && (
          <MapStyleSwitcher 
            onStyleChange={setMapStyle}
            currentStyle={mapStyle}
          />
        )}
      </div>

      <div className="absolute bottom-4 right-4 p-3 bg-card/95 backdrop-blur-glass border border-border rounded-lg shadow-panel text-xs text-muted-foreground">
        <p>© {mapType === 'mapbox' ? 'Mapbox' : 'Cesium'} · 3D Map Viewer</p>
      </div>
    </div>
  );
};

export default Index;
