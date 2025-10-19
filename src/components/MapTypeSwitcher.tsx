import { Globe, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface MapTypeSwitcherProps {
  currentMap: 'mapbox' | 'cesium';
  onMapChange: (mapType: 'mapbox' | 'cesium') => void;
}

const MapTypeSwitcher = ({ currentMap, onMapChange }: MapTypeSwitcherProps) => {
  return (
    <Card className="p-2 bg-card/95 backdrop-blur-glass border-border shadow-panel">
      <div className="flex gap-2">
        <Button
          variant={currentMap === 'mapbox' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onMapChange('mapbox')}
          className="gap-2"
        >
          <Map className="h-4 w-4" />
          Mapbox
        </Button>
        <Button
          variant={currentMap === 'cesium' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onMapChange('cesium')}
          className="gap-2"
        >
          <Globe className="h-4 w-4" />
          Cesium
        </Button>
      </div>
    </Card>
  );
};

export default MapTypeSwitcher;
