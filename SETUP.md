# Setup Guide

## Quick Start

### 1. Backend Setup

```bash
# Navigate to backend
cd StreamingAPI

# Restore and build
dotnet restore
dotnet build

# Run the API
dotnet run
```

The API will be available at `http://localhost:5000`

You can also view the API documentation at `http://localhost:5000/swagger`

### 2. Frontend Setup

In a new terminal:

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Testing

1. Make sure both backend and frontend are running
2. Open `http://localhost:3000` in your browser
3. Search for a series (e.g., "Breaking Bad", "Game of Thrones")
4. Click on an episode to start streaming

## Troubleshooting

### Backend won't start
- Make sure .NET 8.0 SDK is installed
- Check that port 5000 is available
- Verify the SerienStreamAPI project reference is correct

### Frontend can't connect to API
- Ensure the backend is running on port 5000
- Check browser console for CORS errors
- Verify the API URL in `src/services/api.js`

### Videos don't play
- Some hosters may require specific headers or have geo-restrictions
- Try selecting a different episode with a different hoster
- Check browser console for errors

