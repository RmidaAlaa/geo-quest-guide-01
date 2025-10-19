import { useState, useCallback, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxMap from '@/components/MapboxMap';
import LocationSearch from '@/components/LocationSearch';
import DirectionsPanel from '@/components/DirectionsPanel';
import MapStyleSwitcher from '@/components/MapStyleSwitcher';
import { toast } from 'sonner';

const Index = () => {
  const accessToken = 'pk.eyJ1Ijoicm1pZGFhYSIsImEiOiJjbWd3ejYwamYwenlpMm1xa3J4OHpmdjg2In0.tumEyRZ2iMmza0hxPxB7Cw';
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [mapStyle, setMapStyle] = useState('mapbox://styles/mapbox/standard');
  const [isLoadingDirections, setIsLoadingDirections] = useState(false);
  const [directions, setDirections] = useState<any>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const routeLayerId = 'route-layer';

  const handleMapLoad = useCallback((loadedMap: mapboxgl.Map) => {
    setMap(loadedMap);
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
    if (!map) return;

    const coordinates = await geocodeLocation(query);
    
    if (coordinates) {
      clearMarkers();
      clearRoute();
      setDirections(null);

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
      <MapboxMap accessToken={accessToken} onMapLoad={handleMapLoad} mapStyle={mapStyle} />
      
      <div className="absolute top-4 left-4 right-4 md:left-4 md:right-auto md:w-96 space-y-4 z-10">
        <LocationSearch onSearch={handleLocationSearch} />
        <DirectionsPanel 
          onGetDirections={handleGetDirections}
          directions={directions}
          isLoading={isLoadingDirections}
        />
      </div>

      <div className="absolute top-4 right-4 z-10">
        <MapStyleSwitcher 
          onStyleChange={setMapStyle}
          currentStyle={mapStyle}
        />
      </div>

      <div className="absolute bottom-4 right-4 p-3 bg-card/95 backdrop-blur-glass border border-border rounded-lg shadow-panel text-xs text-muted-foreground">
        <p>© Mapbox · 3D Map with Routing</p>
      </div>
    </div>
  );
};

export default Index;
