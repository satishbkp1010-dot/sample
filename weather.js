document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('weather-form');
    const input = document.getElementById('city-input');
    const loadingSpinner = document.getElementById('loading-spinner');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    const weatherContent = document.getElementById('weather-content');

    // DOM Elements for Weather Data
    const cityNameEl = document.getElementById('city-name');
    const currentDateEl = document.getElementById('current-date');
    const currentTempEl = document.getElementById('current-temp');
    const currentConditionEl = document.getElementById('current-condition');
    const currentIconEl = document.getElementById('current-icon');
    const windSpeedEl = document.getElementById('wind-speed');
    const humidityEl = document.getElementById('humidity');
    const forecastContainer = document.getElementById('forecast-container');

    // WMO Weather interpretation codes (https://open-meteo.com/en/docs)
    const weatherCodes = {
        0: { text: 'Clear sky', icon: '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>' },
        1: { text: 'Mainly clear', icon: '<path d="M14 11.998C14 15.864 10.866 19 7 19C5.82 19 4.708 18.708 3.75 18.204C4.697 19.314 6.108 20 7.684 20C10.62 20 13 17.62 13 14.684C13 13.108 12.314 11.697 11.204 10.75C11.708 11.708 12 12.82 12 14"></path><circle cx="15" cy="8" r="5"></circle>' },
        2: { text: 'Partly cloudy', icon: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>' },
        3: { text: 'Overcast', icon: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>' },
        45: { text: 'Fog', icon: '<line x1="4" y1="14" x2="20" y2="14"></line><line x1="4" y1="18" x2="20" y2="18"></line><line x1="4" y1="10" x2="20" y2="10"></line>' },
        48: { text: 'Depositing rime fog', icon: '<line x1="4" y1="14" x2="20" y2="14"></line><line x1="4" y1="18" x2="20" y2="18"></line><line x1="4" y1="10" x2="20" y2="10"></line>' },
        51: { text: 'Light drizzle', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' },
        53: { text: 'Moderate drizzle', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' },
        55: { text: 'Dense drizzle', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' },
        61: { text: 'Slight rain', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' },
        63: { text: 'Moderate rain', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' },
        65: { text: 'Heavy rain', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' },
        71: { text: 'Slight snow', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><line x1="8" y1="19" x2="8" y2="21"></line><line x1="12" y1="19" x2="12" y2="21"></line><line x1="16" y1="19" x2="16" y2="21"></line>' }, // simplified
        95: { text: 'Thunderstorm', icon: '<path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><polygon points="13 19 22 21 16 23 15 28 8 26 14 24"></polygon>' }
    };

    // Default icon if code not found
    const defaultIcon = '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path>';
    
    function getWeatherInfo(code) {
        if (weatherCodes[code]) {
            return weatherCodes[code];
        }
        // Group fallback
        if (code >= 71 && code <= 86) return { text: 'Snow', icon: defaultIcon };
        if (code >= 95) return { text: 'Thunderstorm', icon: defaultIcon };
        return { text: 'Unknown', icon: defaultIcon };
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const city = input.value.trim();
        if (!city) return;

        // Reset UI
        weatherContent.classList.add('visually-hidden');
        errorMessage.classList.add('visually-hidden');
        loadingSpinner.classList.remove('visually-hidden');

        try {
            // 1. Geocoding API to get lat/long
            const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
            
            if (!geoResponse.ok) throw new Error('Network response was not ok');
            
            const geoData = await geoResponse.json();
            
            if (!geoData.results || geoData.results.length === 0) {
                throw new Error('City not found');
            }

            const location = geoData.results[0];
            const lat = location.latitude;
            const lon = location.longitude;
            const formattedCityName = `${location.name}${location.admin1 ? ', ' + location.admin1 : ''}, ${location.country_code}`;

            // 2. Weather API to get current and forecast
            const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`);
            
            if (!weatherResponse.ok) throw new Error('Failed to fetch weather data');
            
            const weatherData = await weatherResponse.json();
            
            // 3. Update DOM
            updateUI(formattedCityName, weatherData);

        } catch (error) {
            console.error('Weather fetch error:', error);
            errorText.textContent = error.message === 'City not found' ? 'City not found. Please check spelling.' : 'Unable to retrieve weather data.';
            errorMessage.classList.remove('visually-hidden');
        } finally {
            loadingSpinner.classList.add('visually-hidden');
        }
    });

    function updateUI(cityName, data) {
        // Current Data
        const current = data.current;
        const daily = data.daily;
        
        cityNameEl.textContent = cityName;
        
        // Format Date
        const now = new Date();
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        currentDateEl.textContent = now.toLocaleDateString('en-US', options);

        currentTempEl.textContent = Math.round(current.temperature_2m);
        windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;
        humidityEl.textContent = `${current.relative_humidity_2m}%`;

        const weatherInfo = getWeatherInfo(current.weather_code);
        currentConditionEl.textContent = weatherInfo.text;
        currentIconEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${weatherInfo.icon}</svg>`;

        // Forecast Data
        forecastContainer.innerHTML = '';
        
        // We get 7 days of forecast. Start from index 1 (tomorrow) or 0 (today)
        for (let i = 1; i <= 6; i++) {
            if(!daily.time[i]) continue;
            
            const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const code = daily.weather_code[i];
            const fcInfo = getWeatherInfo(code);

            const card = document.createElement('div');
            card.className = 'forecast-card';
            card.innerHTML = `
                <span class="fc-day">${dayName}</span>
                <div class="fc-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${fcInfo.icon}</svg>
                </div>
                <span class="fc-temp">${maxTemp}° / ${minTemp}°</span>
            `;
            forecastContainer.appendChild(card);
        }

        // Show Content
        weatherContent.classList.remove('visually-hidden');
    }
});
