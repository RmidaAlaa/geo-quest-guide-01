import { useState } from 'react';
import { Key, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface ApiKeyInputProps {
  onSubmit: (apiKey: string) => void;
}

const ApiKeyInput = ({ onSubmit }: ApiKeyInputProps) => {
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onSubmit(apiKey.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-map">
      <Card className="max-w-md w-full p-6 shadow-elevated">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
            <Key className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Mapbox Access Token Required</h1>
          <p className="text-muted-foreground text-sm">
            Enter your Mapbox public token to use the 3D map and routing features.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="text"
              placeholder="pk.eyJ1IjoiZXhhbXBsZS..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="font-mono text-sm"
            />
          </div>

          <Button type="submit" className="w-full" disabled={!apiKey.trim()}>
            Continue
          </Button>
        </form>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm space-y-2">
          <p className="font-medium">How to get your token:</p>
          <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
            <li>Go to <a href="https://mapbox.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center">mapbox.com <ExternalLink className="h-3 w-3 ml-1" /></a></li>
            <li>Sign up or log in to your account</li>
            <li>Navigate to your Account → Tokens</li>
            <li>Copy your default public token</li>
          </ol>
        </div>
      </Card>
    </div>
  );
};

export default ApiKeyInput;
