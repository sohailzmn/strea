# Streaming App

A minimalist movie and series streaming application using [SerienStreamAPI](https://github.com/IcySnex/SerienStreamAPI).

## Architecture

This project consists of two parts:
- **Backend**: ASP.NET Core Web API (`StreamingAPI/`) that wraps the SerienStreamAPI library
- **Frontend**: React application with Vite (`src/`) with minimalist design

## Features

- Search for series and movies
- Browse episodes and seasons
- Stream videos with extracted direct stream URLs
- Minimalist design with clean typography
- Responsive layout

## Prerequisites

- .NET 8.0 SDK
- Node.js 18+ and npm
- (Optional) FFmpeg for video downloading (not required for streaming)

## Setup

### Backend (ASP.NET Core API)

1. Navigate to the backend directory:
```bash
cd StreamingAPI
```

2. Restore dependencies and build:
```bash
dotnet restore
dotnet build
```

3. Run the backend API:
```bash
dotnet run
```

The API will be available at `http://localhost:5000`

### Frontend (React)

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open http://localhost:3000 in your browser

## Configuration

### Backend Configuration

Edit `StreamingAPI/appsettings.json` to configure:

```json
{
  "SerienStream": {
    "HostUrl": "https://s.to/",
    "Site": "serie",
    "IgnoreCertificateValidation": false
  }
}
```

- **HostUrl**: The base URL (e.g., `https://s.to/` for SerienStream or `https://aniworld.to/` for AniWorld)
- **Site**: `"serie"` for SerienStream or `"anime"` for AniWorld
- **IgnoreCertificateValidation**: Set to `true` if SSL certificate validation needs to be bypassed

### Frontend Configuration

The frontend API URL is configured in `src/services/api.js`. By default, it points to `http://localhost:5000`.

## API Endpoints

- `GET /api/series/search?title={title}` - Search for a series
- `GET /api/series/{title}/episodes?season={season}` - Get episodes for a season
- `GET /api/series/{title}/movies` - Get movies for a series
- `GET /api/series/{title}/episodes/{season}/{episode}/stream` - Get stream URL for an episode
- `GET /api/series/{title}/movies/{movieNumber}/stream` - Get stream URL for a movie

## Design

The app follows a minimalist design philosophy:
- **Colors**: Black (#1a1a1a), white, and gray (#6b6b6b) only
- **Typography**: Inter font family with clear hierarchy
- **Spacing**: Minimum 32px padding/margins throughout
- **Shapes**: Simple geometric forms, no decorative elements

## How to Use

1. Search for a series by entering its title in the search bar
2. Once a series is found, browse available seasons and episodes
3. Click on an episode or movie to start streaming
4. The app will automatically extract and play the video stream

## Legal Notice

This library is for educational purposes only. Downloading or accessing copyrighted content without permission may be illegal in your country. Use at your own risk.

## License

This project uses the SerienStreamAPI library which is licensed under GPL-3.0.
