import { useEffect, useRef, useState } from 'react';
import * as Cesium from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

interface CesiumMapProps {
  onMapLoad?: (viewer: Cesium.Viewer) => void;
}

const CesiumMap = ({ onMapLoad }: CesiumMapProps) => {
  const cesiumContainer = useRef<HTMLDivElement>(null);
  const viewer = useRef<Cesium.Viewer | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (!cesiumContainer.current || viewer.current) return;

    const initViewer = async () => {
      try {
        // Set Cesium Ion access token (using default token for demo)
        Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlYWE1OWUxNy1mMWZiLTQzYjYtYTQ0OS1kMWFjYmFkNjc5YzciLCJpZCI6NTc3MzMsImlhdCI6MTYyNzg0NTE4Mn0.XcKpgANiY19MC4bdFUXMVEBToBmqS8kuYpUlxJHYZxk';

        const terrainProvider = await Cesium.createWorldTerrainAsync();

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
