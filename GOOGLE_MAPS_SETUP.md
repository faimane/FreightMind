# Google Maps API Setup for FreightMind Fleet Tracking

To enable real-time fleet tracking with Google Maps, you need to configure a Google Maps API key.

## Quick Setup Steps

1. **Get Google Maps API Key:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable these APIs:
     - Maps JavaScript API
     - Geocoding API
     - Directions API
   - Create credentials → API Key
   - Copy the API key (starts with `AIza`)

2. **Configure in FreightMind:**
   - Add your API key as environment secret: `GOOGLE_MAPS_API_KEY`
   - The system automatically uses `VITE_GOOGLE_MAPS_API_KEY` for frontend

3. **API Restrictions (Recommended):**
   - Restrict key to specific APIs listed above
   - Add HTTP referrer restrictions for production

## Features Enabled

✓ **Real-time vehicle tracking** - Live GPS positions on interactive map
✓ **Route optimization** - Dynamic route calculation and display  
✓ **Geofencing** - Boundary monitoring and alerts
✓ **Driver location history** - Historical tracking data
✓ **Traffic-aware routing** - Real-time traffic integration
✓ **Multi-vehicle view** - Fleet overview with status indicators

## Usage Limits

- **Free tier**: 28,000 map loads per month
- **Pay-as-you-go**: $7 per 1,000 requests after free tier
- **Enterprise**: Contact Google for volume pricing

## Security Notes

- Never expose API key in client-side code without restrictions
- Use environment variables for all API keys
- Monitor usage in Google Cloud Console
- Set up billing alerts to prevent unexpected charges

The fleet tracking system will automatically activate once the API key is configured.