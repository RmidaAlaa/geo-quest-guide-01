import { useState, useCallback, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import * as Cesium from 'cesium';
import MapboxMap from '@/components/MapboxMap';
import CesiumMap from '@/components/CesiumMap';
import LocationSearch from '@/components/LocationSearch';
import DirectionsPanel from '@/components/DirectionsPanel';
import MapStyleSwitcher from '@/components/MapStyleSwitcher';
import MapTypeSwitcher from '@/components/MapTypeSwitcher';
import ViewModeSwitcher from '@/components/ViewModeSwitcher';
import { toast } from 'sonner';

const Index = () => {
  const accessToken = 'pk.eyJ1Ijoicm1pZGFhYSIsImEiOiJjbWd3ejYwamYwenlpMm1xa3J4OHpmdjg2In0.tumEyRZ2iMmza0hxPxB7Cw';
  const [mapType, setMapType] = useState<'mapbox' | 'cesium'>('mapbox');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('3d');
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [cesiumViewer, setCesiumViewer] = useState<Cesium.Viewer | null>(null);
  const [mapStyle, setMapStyle] = useState('mapbox://styles/mapbox/standard');
  const [isLoadingDirections, setIsLoadingDirections] = useState(false);
  const [directions, setDirections] = useState<any>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const cesiumEntitiesRef = useRef<Cesium.Entity[]>([]);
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
    
    if (cesiumViewer) {
      cesiumEntitiesRef.current.forEach(entity => cesiumViewer.entities.remove(entity));
      cesiumEntitiesRef.current = [];
    }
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
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${accessToken}&limit=1`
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
    if (mapType === 'mapbox' && !map) return;
    if (mapType === 'cesium' && !cesiumViewer) return;

    const locationData = await geocodeLocation(query);
    
    if (locationData) {
      clearMarkers();
      clearRoute();
      setDirections(null);

      const { coordinates, bbox, placeType, placeName } = locationData;

      // Determine zoom/altitude based on place type
      let zoom = 14;
      let altitude = 5000;
      
      if (placeType === 'country') {
        zoom = 5;
        altitude = 1000000;
      } else if (placeType === 'region') {
        zoom = 7;
        altitude = 500000;
      } else if (placeType === 'place' || placeType === 'district') {
        zoom = 11;
        altitude = 50000;
      } else if (placeType === 'locality' || placeType === 'neighborhood') {
        zoom = 13;
        altitude = 15000;
      } else if (placeType === 'address' || placeType === 'poi') {
        zoom = 16;
        altitude = 2000;
      }

      if (mapType === 'mapbox' && map) {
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
              pitch: 60,
              duration: 2000,
              maxZoom: 16
            }
          );
        } else {
          map.flyTo({
            center: coordinates,
            zoom: zoom,
            pitch: 60,
            duration: 2000,
            essential: true
          });
        }
      } else if (mapType === 'cesium' && cesiumViewer) {
        const entity = cesiumViewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(coordinates[0], coordinates[1]),
          point: {
            pixelSize: 12,
            color: Cesium.Color.fromCssColorString('#0EA5E9'),
            outlineColor: Cesium.Color.WHITE,
            outlineWidth: 2
          },
          label: {
            text: placeName || query,
            font: '14pt sans-serif',
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            outlineWidth: 2,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            pixelOffset: new Cesium.Cartesian2(0, -12),
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK
          },
        });

        cesiumEntitiesRef.current.push(entity);

        // Use bbox for better framing if available
        if (bbox && bbox.length === 4) {
          const west = Cesium.Math.toRadians(bbox[0]);
          const south = Cesium.Math.toRadians(bbox[1]);
          const east = Cesium.Math.toRadians(bbox[2]);
          const north = Cesium.Math.toRadians(bbox[3]);

          const rectangle = new Cesium.Rectangle(west, south, east, north);
          
          cesiumViewer.camera.flyTo({
            destination: cesiumViewer.camera.getRectangleCameraCoordinates(rectangle),
            duration: 2,
            orientation: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(-45),
              roll: 0.0
            }
          });
        } else {
          cesiumViewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(coordinates[0], coordinates[1], altitude),
            duration: 2,
            orientation: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(-45),
              roll: 0.0
            }
          });
        }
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
        <MapboxMap accessToken={accessToken} onMapLoad={handleMapLoad} mapStyle={mapStyle} viewMode={viewMode} />
      ) : (
        <CesiumMap onMapLoad={handleCesiumLoad} viewMode={viewMode} />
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
        <ViewModeSwitcher
          viewMode={viewMode}
          onViewModeChange={setViewMode}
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
