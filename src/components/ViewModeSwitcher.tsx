import { Globe, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ViewModeSwitcherProps {
  viewMode: '2d' | '3d';
  onViewModeChange: (mode: '2d' | '3d') => void;
}

const ViewModeSwitcher = ({ viewMode, onViewModeChange }: ViewModeSwitcherProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 bg-card/95 backdrop-blur-sm border-border shadow-lg"
            onClick={() => onViewModeChange(viewMode === '2d' ? '3d' : '2d')}
          >
            {viewMode === '2d' ? (
              <Globe className="h-5 w-5" />
            ) : (
              <Map className="h-5 w-5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>Switch to {viewMode === '2d' ? '3D Globe' : '2D Map'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default ViewModeSwitcher;
