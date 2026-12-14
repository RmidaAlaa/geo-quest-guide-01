# 3D Map Navigator

> A React + Mapbox GL web map that finds places, switches between a flat 2D and a tilted 3D view across nine map styles, and plans driving routes with distance, duration and turn-by-turn steps.

## Features

- **Place search** – Mapbox Geocoding API (first match); the map flies to the result and drops a marker with a popup.
- **Driving directions** – geocodes the origin and destination, calls the Mapbox Directions API (`driving` profile, GeoJSON geometry, steps), draws the route as a line layer, fits the map to it, and lists total distance, duration and each maneuver instruction.
- **Open in Google Maps** – sends the same origin and destination to Google Maps in a new tab.
- **2D / 3D view** – pitch 0° or 45–60°, animated.
- **Nine map styles** – Standard, Streets, Outdoors, Light, Dark, Satellite, Satellite Streets, Navigation Day, Navigation Night.
- **Responsive layout** – Tailwind CSS and shadcn/ui components.

The app was scaffolded with [Lovable](https://lovable.dev) (React + Vite + shadcn/ui template); commits from the Lovable bot are in the history.

## Architecture

```mermaid
flowchart TB
    subgraph UI["React app (src/pages/Index.tsx)"]
        LS["LocationSearch<br/>+ MapStyleSwitcher"]
        DP["DirectionsPanel<br/>origin · destination · steps"]
        VM["ViewModeSwitcher<br/>2D / 3D"]
        MAP["MapboxMap<br/>mapbox-gl Map"]
        IDX["Index page state<br/>map · style · view mode · markers · route"]
    end
    LS --> IDX
    DP --> IDX
    VM --> IDX
    IDX --> MAP
    IDX -- "GET /geocoding/v5/mapbox.places" --> GEO["Mapbox Geocoding API"]
    IDX -- "GET /directions/v5/mapbox/driving" --> DIR["Mapbox Directions API"]
    MAP -- "style + tiles" --> TILES["Mapbox styles and tiles"]
    DP -- "new tab" --> GM["Google Maps"]
```

### Route request

```mermaid
sequenceDiagram
    actor U as User
    participant P as DirectionsPanel
    participant I as Index page
    participant G as Geocoding API
    participant D as Directions API
    participant M as Map
    U->>P: origin + destination, submit
    P->>I: onGetDirections(origin, destination)
    I->>G: geocode origin
    I->>G: geocode destination
    G-->>I: coordinates
    I->>M: origin and destination markers
    I->>D: driving route, geometries=geojson, steps=true
    D-->>I: route geometry, distance, duration, steps
    I->>M: add or update the route line layer, fit bounds
    I-->>P: directions
    P-->>U: distance, duration, step list
```

## Tech stack

- React 18, TypeScript 5, Vite 5
- Mapbox GL JS 3, Mapbox Geocoding and Directions REST APIs
- Tailwind CSS 3, shadcn/ui (Radix UI), lucide-react icons
- TanStack Query provider, React Router

## Build and run

Requirements: Node.js 18+.

```bash
git clone https://github.com/RmidaAlaa/geo-quest-guide-01.git
cd geo-quest-guide-01
npm install
npm run dev
```

The Mapbox public token is set as `accessToken` in `src/pages/Index.tsx`. To use your own, create one at [account.mapbox.com](https://account.mapbox.com/access-tokens/) and replace it there. (`ApiKeyInput.tsx`, a token prompt component, exists but is not used by the page.)

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── pages/
│   ├── Index.tsx              # Page state, geocoding, routing, markers, route layer
│   └── NotFound.tsx
├── components/
│   ├── MapboxMap.tsx          # Map creation, navigation control, style and pitch changes
│   ├── LocationSearch.tsx     # Search bar
│   ├── DirectionsPanel.tsx    # Route form, summary and step list
│   ├── MapStyleSwitcher.tsx   # Nine Mapbox styles
│   ├── ViewModeSwitcher.tsx   # 2D / 3D toggle
│   ├── ApiKeyInput.tsx        # Token prompt (unused)
│   └── ui/                    # shadcn/ui components
├── hooks/, lib/
└── main.tsx, App.tsx
```

## Author

**Ala Rmida** – [GitHub](https://github.com/RmidaAlaa)
