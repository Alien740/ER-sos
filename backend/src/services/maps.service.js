const axios = require('axios');

class MapsService {
  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
    this.enabled = Boolean(this.apiKey);
  }

  async reverseGeocode(latitude, longitude) {
    if (!this.enabled || latitude === undefined || longitude === undefined) {
      return null;
    }

    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
          latlng: `${latitude},${longitude}`,
          key: this.apiKey
        },
        timeout: 7000
      });

      const result = response.data?.results?.[0];
      return result?.formatted_address || null;
    } catch (error) {
      console.error('Reverse geocoding failed:', error.message);
      return null;
    }
  }
}

module.exports = new MapsService();
