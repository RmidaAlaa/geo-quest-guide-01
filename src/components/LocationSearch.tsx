import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface LocationSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  children?: React.ReactNode;
}

const LocationSearch = ({ onSearch, placeholder = "Search location...", children }: LocationSearchProps) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <Card className="p-3 sm:p-4 bg-card/95 backdrop-blur-sm border-border shadow-lg">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-background text-sm sm:text-base"
          />
        </div>
        <Button type="submit" size="icon" className="shrink-0 h-9 w-9 sm:h-10 sm:w-10">
          <Search className="h-4 w-4" />
        </Button>
        {children}
      </form>
    </Card>
  );
};

export default LocationSearch;
