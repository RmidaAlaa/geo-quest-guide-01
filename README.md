# 3D Map Navigator

An interactive web map to search places, switch between 2D and 3D views, and plan driving routes with step-by-step directions. Built with React and Mapbox GL.

## Features

- **Location search** – find addresses, cities and points of interest with Mapbox Geocoding
- **Route planning** – driving routes with distance, duration and turn-by-turn instructions (Mapbox Directions)
- **2D / 3D view** – switch between a flat map and a tilted 3D view
- **Map styles** – Standard, Streets, Outdoors, Light, Dark, Satellite, Satellite Streets and Navigation (day/night)
- **Google Maps link** – open the same route in Google Maps
- **Responsive UI** – works on desktop and mobile

## Tech Stack

- React 18, TypeScript, Vite
- Tailwind CSS, shadcn/ui
- Mapbox GL JS, Mapbox Geocoding and Directions APIs

## Project Structure

```
src/
├── components/
│   ├── MapboxMap.tsx          # Map setup and controls
│   ├── LocationSearch.tsx     # Search bar
│   ├── DirectionsPanel.tsx    # Route form and step list
│   ├── MapStyleSwitcher.tsx   # Map style picker
│   ├── ViewModeSwitcher.tsx   # 2D/3D toggle
│   ├── ApiKeyInput.tsx        # Mapbox token prompt
│   └── ui/                    # shadcn/ui components
├── pages/
│   └── Index.tsx              # Main page: search and routing logic
└── main.tsx
```

## Getting Started

### Requirements
- Node.js 18+
- A free Mapbox public access token ([get one here](https://account.mapbox.com/access-tokens/))

### Installation

```bash
git clone https://github.com/RmidaAlaa/geo-quest-guide-01.git
cd geo-quest-guide-01
npm install
npm run dev
```

Open the local URL shown in the terminal. On first launch, paste your Mapbox token when the app asks for it.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Author

**Ala Rmida** – [GitHub](https://github.com/RmidaAlaa)
