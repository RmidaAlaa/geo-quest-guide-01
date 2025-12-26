import { Map, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ViewModeSwitcherProps {
  viewMode: '2d' | '3d';
  onViewModeChange: (mode: '2d' | '3d') => void;
}

const ViewModeSwitcher = ({ viewMode, onViewModeChange }: ViewModeSwitcherProps) => {
  return (
    <Card className="p-2 bg-card/95 backdrop-blur-glass border-border shadow-panel">
      <div className="flex gap-2">
        <Button
          variant={viewMode === '2d' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onViewModeChange('2d')}
          className="gap-2"
        >
          <Map className="h-4 w-4" />
          2D
        </Button>
        <Button
          variant={viewMode === '3d' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onViewModeChange('3d')}
          className="gap-2"
        >
          <Globe2 className="h-4 w-4" />
          3D
        </Button>
      </div>
    </Card>
  );
};

export default ViewModeSwitcher;
