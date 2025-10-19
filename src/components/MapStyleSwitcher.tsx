import { useState } from 'react';
import { Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MapStyleSwitcherProps {
  onStyleChange: (styleUrl: string) => void;
  currentStyle: string;
}

const MAP_STYLES = [
  { id: 'standard', name: 'Standard', url: 'mapbox://styles/mapbox/standard' },
  { id: 'streets', name: 'Streets', url: 'mapbox://styles/mapbox/streets-v12' },
  { id: 'outdoors', name: 'Outdoors', url: 'mapbox://styles/mapbox/outdoors-v12' },
  { id: 'light', name: 'Light', url: 'mapbox://styles/mapbox/light-v11' },
  { id: 'dark', name: 'Dark', url: 'mapbox://styles/mapbox/dark-v11' },
  { id: 'satellite', name: 'Satellite', url: 'mapbox://styles/mapbox/satellite-v9' },
  { id: 'satellite-streets', name: 'Satellite Streets', url: 'mapbox://styles/mapbox/satellite-streets-v12' },
  { id: 'navigation-day', name: 'Navigation Day', url: 'mapbox://styles/mapbox/navigation-day-v1' },
  { id: 'navigation-night', name: 'Navigation Night', url: 'mapbox://styles/mapbox/navigation-night-v1' },
];

const MapStyleSwitcher = ({ onStyleChange, currentStyle }: MapStyleSwitcherProps) => {
  const getCurrentStyleName = () => {
    const style = MAP_STYLES.find(s => s.url === currentStyle);
    return style ? style.name : 'Standard';
  };

  return (
    <Card className="bg-card/95 backdrop-blur-glass border-border shadow-panel">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="w-full gap-2">
            <Layers className="h-4 w-4" />
            {getCurrentStyleName()}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {MAP_STYLES.map((style) => (
            <DropdownMenuItem
              key={style.id}
              onClick={() => onStyleChange(style.url)}
              className={currentStyle === style.url ? 'bg-primary/10' : ''}
            >
              {style.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </Card>
  );
};

export default MapStyleSwitcher;
