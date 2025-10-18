import { useState } from 'react';
import { Navigation, MapPin, Flag, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface DirectionsPanelProps {
  onGetDirections: (origin: string, destination: string) => void;
  directions?: any;
  isLoading?: boolean;
}

const DirectionsPanel = ({ onGetDirections, directions, isLoading }: DirectionsPanelProps) => {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (origin.trim() && destination.trim()) {
      onGetDirections(origin.trim(), destination.trim());
    }
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)}m`;
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}min`;
    return `${minutes}min`;
  };

  return (
    <Card className="p-4 bg-card/95 backdrop-blur-glass border-border shadow-panel">
      <div className="flex items-center gap-2 mb-4">
        <Navigation className="h-5 w-5 text-primary" />
        <h2 className="font-semibold text-lg">Directions</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 mb-4">
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
          <Input
            type="text"
            placeholder="Starting point"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>
        
        <div className="relative">
          <Flag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-accent" />
          <Input
            type="text"
            placeholder="Destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2" />
              Loading route...
            </>
          ) : (
            <>
              <Navigation className="h-4 w-4 mr-2" />
              Get Directions
            </>
          )}
        </Button>
      </form>

      {directions && directions.routes && directions.routes.length > 0 && (
        <div className="space-y-4">
          <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Distance:</span>
              <span className="text-primary font-semibold">
                {formatDistance(directions.routes[0].distance)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-1">
              <span className="font-medium">Duration:</span>
              <span className="text-accent font-semibold">
                {formatDuration(directions.routes[0].duration)}
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-2">Turn-by-turn directions:</h3>
            <ScrollArea className="h-64">
              <div className="space-y-2 pr-4">
                {directions.routes[0].legs[0].steps.map((step: any, index: number) => (
                  <div
                    key={index}
                    className="flex gap-3 p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-relaxed">{step.maneuver.instruction}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistance(step.distance)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      )}
    </Card>
  );
};

export default DirectionsPanel;
