const axios = require('axios');

const getWeatherForecast = async (req, res, next) => {
  try {
    const { district } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    // Fallback realistic Sri Lankan agricultural weather data if API key is not configured
    if (!apiKey) {
      const mockWeather = {
        district: district || 'Nuwara Eliya',
        current: { temp: 19.5, condition: 'Light Rain', humidity: 88, rainfallMm: 4.2 },
        forecast: [
          { day: 'Monday', tempMax: 21, tempMin: 16, condition: 'Showers', rainfall: 6.5 },
          { day: 'Tuesday', tempMax: 22, tempMin: 17, condition: 'Partly Cloudy', rainfall: 1.2 },
          { day: 'Wednesday', tempMax: 20, tempMin: 15, condition: 'Heavy Rain', rainfall: 14.8 },
          { day: 'Thursday', tempMax: 23, tempMin: 17, condition: 'Sunny intervals', rainfall: 0.0 },
          { day: 'Friday', tempMax: 22, tempMin: 16, condition: 'Light Drizzle', rainfall: 2.1 },
        ],
        advisory: 'Favorable conditions for up-country harvesting. Ensure proper drainage in carrot plots.',
      };
      return res.json({ success: true, source: 'mock_sri_lanka_fallback', data: mockWeather });
    }

    // Real OpenWeatherMap API integration
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${district || 'Nuwara Eliya'},LK&limit=1&appid=${apiKey}`;
    const geoRes = await axios.get(geoUrl);
    
    if (!geoRes.data.length) {
      return res.status(404).json({ success: false, message: 'District not found' });
    }

    const { lat, lon } = geoRes.data[0];
    const weatherUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly&units=metric&appid=${apiKey}`;
    const weatherRes = await axios.get(weatherUrl);

    res.json({ success: true, source: 'openweathermap', data: weatherRes.data });
  } catch (err) {
    next(err);
  }
};

module.exports = { getWeatherForecast };