import { useEffect, useRef, useState } from 'react';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

interface CesiumMapProps {
  onMapLoad?: (viewer: Cesium.Viewer) => void;
  viewMode?: '2d' | '3d';
}

const CesiumMap = ({ onMapLoad, viewMode = '3d' }: CesiumMapProps) => {
  const cesiumContainer = useRef<HTMLDivElement>(null);
  const viewer = useRef<Cesium.Viewer | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle view mode changes
  useEffect(() => {
    if (!viewer.current || !mapLoaded) return;

    if (viewMode === '2d') {
      viewer.current.scene.morphTo2D(1.0);
    } else {
      viewer.current.scene.morphTo3D(1.0);
    }
  }, [viewMode, mapLoaded]);

  useEffect(() => {
    if (viewer.current) return;
    if (!cesiumContainer.current) {
      console.warn('Cesium container not ready');
      return;
    }

    const initViewer = async () => {
      // Guard: WebGL support (broad check to avoid TS type mismatches across Cesium versions)
      const hasWebGL =
        typeof (window as any).WebGL2RenderingContext !== 'undefined' ||
        typeof (window as any).WebGLRenderingContext !== 'undefined';
      if (!hasWebGL) {
        console.error('WebGL is not supported by this browser/hardware.');
        setMapLoaded(true);
        return;
      }

      try {
        // Optional: Use env var if provided; otherwise we'll fall back to non-Ion providers
        const ionToken = (import.meta as any).env?.VITE_CESIUM_ION_TOKEN as string | undefined;
        if (ionToken) {
          Cesium.Ion.defaultAccessToken = ionToken;
        }

        // Terrain with safe fallback (avoids white screen if Ion is unavailable)
        let terrainProvider: Cesium.TerrainProvider | undefined;
        try {
          terrainProvider = await Cesium.createWorldTerrainAsync();
        } catch (e) {
          console.warn('Falling back to EllipsoidTerrainProvider:', e);
          terrainProvider = new Cesium.EllipsoidTerrainProvider();
        }

        // Imagery with safe fallback (OSM) when Ion imagery cannot be fetched
        let imageryProvider: Cesium.ImageryProvider | undefined;
        try {
          imageryProvider = await Cesium.createWorldImageryAsync({
            style: Cesium.IonWorldImageryStyle.AERIAL_WITH_LABELS,
          });
        } catch (e) {
          console.warn('Falling back to OpenStreetMapImageryProvider:', e);
          imageryProvider = new Cesium.OpenStreetMapImageryProvider({
            url: 'https://a.tile.openstreetmap.org/',
          });
        }

        viewer.current = new Cesium.Viewer(cesiumContainer.current!, {
          terrainProvider,
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          animation: false,
          timeline: false,
          fullscreenButton: false,
          vrButton: false,
          infoBox: true,
          selectionIndicator: true,
        });

        // Apply imagery provider explicitly (keeps types happy across Cesium versions)
        if (imageryProvider) {
          const layers = viewer.current.imageryLayers;
          layers.removeAll();
          layers.addImageryProvider(imageryProvider);
        }

        // Enable lighting
        viewer.current.scene.globe.enableLighting = true;

        // Set initial camera position
        viewer.current.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(30, 15, 15000000),
          orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-90),
            roll: 0.0,
          },
        });

        setMapLoaded(true);
        if (onMapLoad && viewer.current) {
          onMapLoad(viewer.current);
        }
      } catch (error) {
        console.error('Error initializing Cesium viewer:', error);
        setMapLoaded(true);
      }
    };

    initViewer();

    return () => {
      viewer.current?.destroy();
      viewer.current = null;
    };
  }, [onMapLoad]);

  return (
    <div className="relative w-full h-full">
      <div ref={cesiumContainer} className="absolute inset-0 rounded-xl" />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading Cesium 3D Globe...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CesiumMap;
