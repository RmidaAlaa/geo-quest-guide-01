import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface LocationSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

const LocationSearch = ({ onSearch, placeholder = "Search location..." }: LocationSearchProps) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <Card className="p-4 bg-card/95 backdrop-blur-glass border-border shadow-panel">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>
        <Button type="submit" size="icon" className="shrink-0">
          <Search className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
};

export default LocationSearch;
