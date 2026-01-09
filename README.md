# Weather Forecast App

A beautiful, responsive weather dashboard built with pure **HTML**, **CSS**, and **JavaScript**.  
Displays current weather conditions and a 5-day forecast — **no API key required**!

## Features

- Current weather: temperature, condition description, humidity, wind speed
- 5-day forecast with min/max temperatures and icons
- Search by city name (with smart fallback for Nigerian cities like "Lagos")
- Auto-detect user's location (with permission)
- Fallback to Lagos, Nigeria if location access is denied
- Day/night-aware weather icons
- Clean, modern UI with earthy/coffee tones
- Loading & error handling
- Mobile responsive design

## Technologies Used

- **HTML5** + **CSS3** (flexbox + grid)
- **Vanilla JavaScript** (ES6+)
- **Open-Meteo** — free weather forecast API (no API key needed)
- **Nominatim** (OpenStreetMap) — free geocoding for city → coordinates
- **Weather Icons** by Erik Flowers — SVG icons loaded directly from GitHub
- **Font Awesome** — for search icon and weather detail icons

## How It Works (No API Keys!)

1. User enters city name → app uses **Nominatim** to get latitude/longitude
2. Coordinates sent to **Open-Meteo** forecast API
3. App parses `weather_code` (WMO standard) → maps to beautiful SVG icons
4. Displays current conditions + next 5 days

## Demo

You can run it locally or host it anywhere (Netlify, Vercel, GitHub Pages, etc.).

**Live Demo** (coming soon – host it yourself in 30 seconds!)

## Installation / Setup

1. Clone or download this repository
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
   - No build step, no server needed!

```bash
# Optional: serve locally with Python (recommended for CORS)
python -m http.server 8000
# Then visit http://localhost:8000

