// index.js - Weather App using Open-Meteo + Nominatim (no API keys)
// Updated: January 2026 - fixed icon loading with correct wi- prefixes

const elements = {
    cityInput: document.getElementById('city-input'),
    searchBtn: document.getElementById('search-btn'),
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    currentWeather: document.getElementById('current-weather'),
    cityName: document.getElementById('city-name'),
    temp: document.getElementById('temp'),
    description: document.getElementById('description'),
    humidity: document.getElementById('humidity'),
    wind: document.getElementById('wind'),
    weatherIcon: document.getElementById('weather-icon'),
    forecastGrid: document.getElementById('forecast-grid')
};

function showLoading(show) {
    elements.loading.style.display = show ? 'block' : 'none';
    elements.error.style.display = 'none';
    elements.currentWeather.style.display = show ? 'none' : 'block';
    elements.forecastGrid.parentElement.style.display = show ? 'none' : 'block';
}

function showError(message) {
    showLoading(false);
    elements.error.textContent = message;
    elements.error.style.display = 'block';
    elements.currentWeather.style.display = 'none';
    elements.forecastGrid.parentElement.style.display = 'none';
}

function getWeatherDescription(code) {
    const codes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
        56: 'Light freezing drizzle', 57: 'Dense freezing drizzle',
        61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
        66: 'Light freezing rain', 67: 'Heavy freezing rain',
        71: 'Slight snow fall', 73: 'Moderate snow fall', 75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
        85: 'Slight snow showers', 86: 'Heavy snow showers',
        95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail'
    };
    return codes[code] || 'Unknown condition';
}

function getIconName(code, isDay = true) {
    // Returns filename WITHOUT 'wi-' prefix
    if (code === 0)                  return isDay ? 'day-sunny' : 'night-clear';
    if (code === 1)                  return isDay ? 'day-sunny-overcast' : 'night-alt-partly-cloudy';
    if (code === 2)                  return isDay ? 'day-cloudy' : 'night-alt-cloudy';
    if (code === 3)                  return 'cloudy';
    if ([45, 48].includes(code))     return 'fog';
    if ([51,53,55,56,57].includes(code)) return 'sprinkle';
    if ([61,63,65,66,67].includes(code)) return 'rain';
    if ([71,73,75,77].includes(code)) return 'snow';
    if ([80,81,82].includes(code))   return 'showers';
    if ([85,86].includes(code))      return 'snow';
    if ([95,96,99].includes(code))   return 'thunderstorm';
    return 'cloud'; // fallback
}

function isLikelyDaytime() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 20; // rough day/night switch (local time)
}

function displayCurrent(data) {
    const isDay = isLikelyDaytime();

    elements.cityName.textContent = data.city || 'Your location';
    elements.temp.textContent = Math.round(data.current.temperature_2m) + '°C';
    elements.description.textContent = getWeatherDescription(data.current.weather_code);
    elements.humidity.textContent = data.current.relative_humidity_2m + '%';
    elements.wind.textContent = Math.round(data.current.wind_speed_10m) + ' km/h';

    const iconName = getIconName(data.current.weather_code, isDay);
    elements.weatherIcon.src = `https://raw.githubusercontent.com/erikflowers/weather-icons/master/svg/wi-${iconName}.svg`;
    elements.weatherIcon.alt = getWeatherDescription(data.current.weather_code);
}

function displayForecast(data) {
    elements.forecastGrid.innerHTML = '';

    const days = data.daily.time;
    const maxT = data.daily.temperature_2m_max;
    const minT = data.daily.temperature_2m_min;
    const codes = data.daily.weather_code;

    // Show next 5 days (skip today if already shown in current)
    for (let i = 1; i <= 5; i++) {
        if (!days[i]) break;

        const dayDiv = document.createElement('div');
        dayDiv.className = 'forecast-day';

        const date = new Date(days[i]);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

        const iconName = getIconName(codes[i], true); // forecast icons usually use day variant
        const iconUrl = `https://raw.githubusercontent.com/erikflowers/weather-icons/master/svg/wi-${iconName}.svg`;

        dayDiv.innerHTML = `
            <h3>${dayName}</h3>
            <img src="${iconUrl}" alt="weather icon">
            <div class="forecast-temp">
                ${Math.round(minT[i])} – ${Math.round(maxT[i])}°C
            </div>
        `;
        elements.forecastGrid.appendChild(dayDiv);
    }
}

async function fetchWeather(lat, lon, cityName = null) {
    showLoading(true);

    try {
        const url = `https://api.open-meteo.com/v1/forecast?` +
            `latitude=${lat}&longitude=${lon}` +
            `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
            `&timezone=auto&forecast_days=6`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather service returned ${res.status}`);

        const data = await res.json();

        // Add city name to the data object for display
        data.city = cityName || 'Current location';

        displayCurrent(data);
        displayForecast(data);

        showLoading(false);
    } catch (err) {
        console.error(err);
        showError('Could not load weather data. Please try again later.');
    }
}

async function searchCity(city) {
    if (!city.trim()) {
        showError('Please enter a city name');
        return;
    }

    showLoading(true);

    try {
        // Use more specific search (helps with cities like Lagos)
        const query = city.includes(',') ? city : `${city}, Nigeria`; // default to Nigeria for better results in your region

        const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/search?` +
            `q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`
        );

        const geo = await geoRes.json();

        if (!geo.length || !geo[0].lat || !geo[0].lon) {
            showError('City not found. Try adding country (e.g. Lagos, Nigeria)');
            return;
        }

        const { lat, lon, display_name } = geo[0];
        // Use first part of display_name as clean city name
        const shortName = display_name.split(',')[0].trim();

        await fetchWeather(lat, lon, shortName);
    } catch (err) {
        console.error(err);
        showError('Error finding the location. Check your connection.');
    }
}

// ────────────────────────────────────────────────
// Event Listeners
// ────────────────────────────────────────────────

elements.searchBtn.addEventListener('click', () => {
    searchCity(elements.cityInput.value);
});

elements.cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchCity(elements.cityInput.value);
    }
});

// Auto-load current location when page opens
if (navigator.geolocation) {
    showLoading(true);
    navigator.geolocation.getCurrentPosition(
        pos => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => {
            // Fallback to Lagos if user denies location
            showError('Location access denied — showing Lagos weather');
            fetchWeather(6.5244, 3.3792, 'Lagos');
        }
    );
} else {
    // Very old browsers – fallback
    showError('Geolocation not supported — showing Lagos weather');
    fetchWeather(6.5244, 3.3792, 'Lagos');
}