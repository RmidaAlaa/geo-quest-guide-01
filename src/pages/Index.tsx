import { useState, useCallback, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxMap from '@/components/MapboxMap';
import LocationSearch from '@/components/LocationSearch';
import DirectionsPanel from '@/components/DirectionsPanel';
import MapStyleSwitcher from '@/components/MapStyleSwitcher';
import ViewModeSwitcher from '@/components/ViewModeSwitcher';
import { Button } from '@/components/ui/button';
import { Navigation, X } from 'lucide-react';
import { toast } from 'sonner';

const Index = () => {
  const accessToken = 'pk.eyJ1Ijoicm1pZGFhYSIsImEiOiJjbWd3ejYwamYwenlpMm1xa3J4OHpmdjg2In0.tumEyRZ2iMmza0hxPxB7Cw';
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('3d');
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [mapStyle, setMapStyle] = useState('mapbox://styles/mapbox/standard');
  const [isLoadingDirections, setIsLoadingDirections] = useState(false);
  const [directions, setDirections] = useState<any>(null);
  const [showDirections, setShowDirections] = useState(false);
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

  const geocodeLocation = async (query: string): Promise<{
    coordinates: [number, number];
    bbox?: [number, number, number, number];
    placeType?: string;
    placeName?: string;
  } | null> => {
    try {
      // Use higher precision with types and language parameters
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${accessToken}&limit=1&types=country,region,postcode,district,place,locality,neighborhood,address,poi&language=en`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        return {
          coordinates: feature.center as [number, number],
          bbox: feature.bbox,
          placeType: feature.place_type?.[0],
          placeName: feature.place_name
        };
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const handleLocationSearch = async (query: string) => {
    if (!map) return;

    const locationData = await geocodeLocation(query);
    
    if (locationData) {
      clearMarkers();
      clearRoute();
      setDirections(null);

      const { coordinates, bbox, placeType, placeName } = locationData;

      // Determine zoom based on place type
      let zoom = 14;
      
      if (placeType === 'country') {
        zoom = 5;
      } else if (placeType === 'region') {
        zoom = 7;
      } else if (placeType === 'place' || placeType === 'district') {
        zoom = 11;
      } else if (placeType === 'locality' || placeType === 'neighborhood') {
        zoom = 13;
      } else if (placeType === 'address' || placeType === 'poi') {
        zoom = 16;
      }

      const marker = new mapboxgl.Marker({ color: '#0EA5E9' })
        .setLngLat(coordinates)
        .setPopup(new mapboxgl.Popup().setHTML(`<div class="p-2"><strong>${placeName || query}</strong></div>`))
        .addTo(map);

      markersRef.current.push(marker);

      // Use bbox for better framing if available
      if (bbox) {
        map.fitBounds(
          [
            [bbox[0], bbox[1]],
            [bbox[2], bbox[3]]
          ],
          {
            padding: 100,
            pitch: viewMode === '3d' ? 60 : 0,
            duration: 2000,
            maxZoom: 16
          }
        );
      } else {
        map.flyTo({
          center: coordinates,
          zoom: zoom,
          pitch: viewMode === '3d' ? 60 : 0,
          duration: 2000,
          essential: true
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
      const originData = await geocodeLocation(origin);
      const destData = await geocodeLocation(destination);

      if (!originData || !destData) {
        toast.error('Could not find one or both locations');
        setIsLoadingDirections(false);
        return;
      }

      const originCoords = originData.coordinates;
      const destCoords = destData.coordinates;

      // Add markers for origin and destination
      const originMarker = new mapboxgl.Marker({ color: '#0EA5E9' })
        .setLngLat(originCoords)
        .setPopup(new mapboxgl.Popup().setHTML(`<div class="p-2"><strong>Origin</strong><br/>${originData.placeName || origin}</div>`))
        .addTo(map);

      const destMarker = new mapboxgl.Marker({ color: '#14B8A6' })
        .setLngLat(destCoords)
        .setPopup(new mapboxgl.Popup().setHTML(`<div class="p-2"><strong>Destination</strong><br/>${destData.placeName || destination}</div>`))
        .addTo(map);

      markersRef.current.push(originMarker, destMarker);

      // Get directions from Mapbox Directions API with higher precision
      const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${originCoords[0]},${originCoords[1]};${destCoords[0]},${destCoords[1]}?geometries=geojson&steps=true&overview=full&access_token=${accessToken}`;
      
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
          pitch: viewMode === '3d' ? 45 : 0,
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
    <div className="relative h-screen w-full bg-background overflow-hidden">
      <MapboxMap accessToken={accessToken} onMapLoad={handleMapLoad} mapStyle={mapStyle} viewMode={viewMode} />
      
      {/* Search area with style switcher */}
      <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-auto sm:w-96 space-y-3 z-10">
        <LocationSearch onSearch={handleLocationSearch}>
          <MapStyleSwitcher 
            onStyleChange={setMapStyle}
            currentStyle={mapStyle}
          />
        </LocationSearch>
        {showDirections && (
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-card border border-border shadow-sm z-10"
              onClick={() => setShowDirections(false)}
            >
              <X className="h-3 w-3" />
            </Button>
            <DirectionsPanel 
              onGetDirections={handleGetDirections}
              directions={directions}
              isLoading={isLoadingDirections}
            />
          </div>
        )}
      </div>

      {/* Right side controls */}
      <div className="absolute top-20 sm:top-4 right-2 sm:right-4 flex flex-col gap-2 z-10">
        <ViewModeSwitcher viewMode={viewMode} onViewModeChange={setViewMode} />
      </div>

      {/* Directions toggle button */}
      {!showDirections && (
        <Button
          variant="default"
          size="icon"
          className="absolute bottom-20 left-2 sm:left-4 h-11 w-11 sm:h-12 sm:w-12 rounded-full shadow-lg z-10"
          onClick={() => setShowDirections(true)}
        >
          <Navigation className="h-5 w-5" />
        </Button>
      )}

      <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 p-2 sm:p-3 bg-card/95 backdrop-blur-sm border border-border rounded-lg shadow-lg text-xs text-muted-foreground">
        <p>© Mapbox · {viewMode === '3d' ? '3D Globe' : '2D Map'}</p>
      </div>
    </div>
  );
};

export default Index;
