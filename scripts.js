// Weather Application Logic

// Configuration
const API_KEY_STORAGE = 'openweather_api_key';
let API_KEY = localStorage.getItem(API_KEY_STORAGE) || '';

// DOM Elements
const apiKeySection = document.getElementById('apiKeySection');
const searchSection = document.getElementById('searchSection');
const apiKeyInput = document.getElementById('apiKeyInput');
const cityInput = document.getElementById('cityInput');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const currentWeather = document.getElementById('currentWeather');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (API_KEY) {
        showSearchSection();
    }
    
    // Enter key support
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchWeather();
    });
    
    apiKeyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveApiKey();
    });
});

function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (key.length < 10) {
        showError('Please enter a valid API key');
        return;
    }
    
    API_KEY = key;
    localStorage.setItem(API_KEY_STORAGE, key);
    showSearchSection();
    hideError();
    
    // Visual feedback
    const btn = document.querySelector('#apiKeySection button');
    btn.innerHTML = '<i data-lucide="check" class="w-5 h-5 inline mr-2"></i> Saved!';
    btn.classList.add('bg-green-500', 'text-white');
    setTimeout(() => {
        apiKeySection.classList.add('hidden');
        lucide.createIcons();
    }, 800);
}

function showSearchSection() {
    apiKeySection.classList.add('hidden');
    searchSection.classList.remove('hidden');
    searchSection.classList.add('fade-in');
}

async function searchWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    if (!API_KEY) {
        showError('API key not found. Please refresh and enter your API key.');
        return;
    }

    showLoading();
    hideError();
    currentWeather.classList.add('hidden');
    
    try {
        // Parallel API calls for current weather and forecast
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`),
            fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`)
        ]);
        
        if (!currentResponse.ok) {
            if (currentResponse.status === 401) {
                throw new Error('Invalid API key. Please check your OpenWeather API key.');
            } else if (currentResponse.status === 404) {
                throw new Error(`City "${city}" not found. Please check the spelling.`);
            } else {
                throw new Error('Failed to fetch weather data. Please try again.');
            }
        }
        
        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();
        
        displayCurrentWeather(currentData);
        displayForecast(forecastData);
        
        currentWeather.classList.remove('hidden');
        currentWeather.classList.add('fade-in');
        
        // Re-initialize icons for dynamic content
        lucide.createIcons();
        
    } catch (err) {
        showError(err.message);
        console.error('Weather fetch error:', err);
    } finally {
        hideLoading();
    }
}

function displayCurrentWeather(data) {
    // Update location and time
    const cityName = `${data.name}${data.sys.country ? ', ' + data.sys.country : ''}`;
    document.getElementById('cityName').textContent = cityName;
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Update weather icon using OpenWeather's official icons
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    document.getElementById('weatherIcon').src = iconUrl;
    document.getElementById('weatherIcon').alt = data.weather[0].description;
    
    // Update temperature data
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('description').textContent = data.weather[0].description;
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°C`;
    document.getElementById('tempRange').textContent = 
        `${Math.round(data.main.temp_max)}° / ${Math.round(data.main.temp_min)}°`;
    
    // Update weather details
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('visibility').textContent = 
        data.visibility ? `${(data.visibility / 1000).toFixed(1)} km` : 'N/A';
    
    // Update background based on weather condition
    updateBackground(data.weather[0].main, data.weather[0].icon);
}

function displayForecast(data) {
    const forecastGrid = document.getElementById('forecastGrid');
    forecastGrid.innerHTML = '';
    
    // Group forecast by day (API returns 3-hour intervals)
    const dailyData = {};
    
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dateKey = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const hour = date.getHours();
        
        // Store midday forecast (12:00 PM) or the first available if not present
        if (!dailyData[dateKey] || (hour >= 11 && hour <= 13)) {
            dailyData[dateKey] = item;
        }
    });
    
    // Convert to array and take first 5 days
    const forecasts = Object.entries(dailyData).slice(0, 5);
    
    forecasts.forEach(([dateKey, day], index) => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        const card = document.createElement('div');
        card.className = `bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center hover:bg-white/20 transition-all duration-300 hover:transform hover:-translate-y-2 shadow-lg fade-in stagger-${index + 1}`;
        
        card.innerHTML = `
            <p class="font-bold text-lg mb-1">${dayName}</p>
            <p class="text-sm text-blue-200 mb-3">${dateStr}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" 
                 alt="${day.weather[0].description}" 
                 class="w-16 h-16 mx-auto my-2 drop-shadow-md">
            <p class="text-3xl font-bold mb-2">${Math.round(day.main.temp)}°C</p>
            <p class="text-sm text-blue-200 capitalize mb-3">${day.weather[0].description}</p>
            <div class="pt-3 border-t border-white/20 text-sm text-blue-200 flex justify-center gap-2">
                <span class="flex items-center gap-1">
                    <i data-lucide="droplets" class="w-4 h-4"></i> ${day.main.humidity}%
                </span>
            </div>
        `;
        
        forecastGrid.appendChild(card);
    });
}

function updateBackground(condition, iconCode) {
    const body = document.body;
    
    // Define gradient backgrounds based on weather conditions
    const weatherGradients = {
        'Clear': {
            day: 'bg-gradient-to-br from-blue-400 via-blue-500 to-orange-300',
            night: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900'
        },
        'Clouds': {
            day: 'bg-gradient-to-br from-gray-400 via-gray-500 to-blue-400',
            night: 'bg-gradient-to-br from-gray-700 via-gray-800 to-blue-900'
        },
        'Rain': {
            day: 'bg-gradient-to-br from-gray-600 via-blue-700 to-gray-800',
            night: 'bg-gradient-to-br from-gray-800 via-blue-900 to-black'
        },
        'Drizzle': {
            day: 'bg-gradient-to-br from-blue-400 via-gray-500 to-blue-600',
            night: 'bg-gradient-to-br from-gray-700 via-blue-800 to-gray-900'
        },
        'Thunderstorm': {
            day: 'bg-gradient-to-br from-gray-700 via-purple-800 to-gray-900',
            night: 'bg-gradient-to-br from-gray-900 via-purple-950 to-black'
        },
        'Snow': {
            day: 'bg-gradient-to-br from-blue-100 via-white to-blue-200 text-gray-800',
            night: 'bg-gradient-to-br from-blue-900 via-gray-800 to-blue-800'
        },
        'Mist': {
            day: 'bg-gradient-to-br from-gray-300 via-gray-400 to-blue-300',
            night: 'bg-gradient-to-br from-gray-700 via-gray-800 to-blue-900'
        },
        'Fog': {
            day: 'bg-gradient-to-br from-gray-300 via-gray-400 to-blue-300',
            night: 'bg-gradient-to-br from-gray-700 via-gray-800 to-blue-900'
        }
    };
    
    const isNight = iconCode && iconCode.includes('n');
    const gradients = weatherGradients[condition] || weatherGradients['Clear'];
    const gradientClass = isNight ? gradients.night : gradients.day;
    
    // Remove existing gradient classes
    body.className = body.className.replace(/bg-gradient-to-br from-\S+ via-\S+ to-\S+/g, '');
    body.className = body.className.replace(/text-\S+/g, '');
    
    // Add new gradient and base classes
    body.className = `min-h-screen transition-all duration-1000 ${gradientClass}`;
    
    // Handle text color for light backgrounds (snow during day)
    if (condition === 'Snow' && !isNight) {
        body.classList.remove('text-white');
        body.classList.add('text-gray-800');
        
        // Update glass panels for light theme
        document.querySelectorAll('.bg-white\\/10').forEach(el => {
            el.classList.remove('bg-white/10', 'text-white');
            el.classList.add('bg-white/30', 'text-gray-800', 'border-gray-300/30');
        });
    } else {
        body.classList.add('text-white');
        body.classList.remove('text-gray-800');
        
        // Reset glass panels to dark theme
        document.querySelectorAll('.bg-white\\/30').forEach(el => {
            el.classList.remove('bg-white/30', 'text-gray-800', 'border-gray-300/30');
            el.classList.add('bg-white/10', 'text-white', 'border-white/20');
        });
    }
}

function showLoading() {
    loading.classList.remove('hidden');
    loading.classList.add('fade-in');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    errorMessage.classList.add('fade-in');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// Optional: Get user's location on startup
function getUserLocation() {
    if (navigator.geolocation && API_KEY) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await fetch(
                        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
                    );
                    const data = await response.json();
                    cityInput.value = data.name;
                    searchWeather();
                } catch (err) {
                    console.error('Geolocation fetch failed:', err);
                }
            },
            (err) => {
                console.log('Geolocation denied or failed');
            }
        );
    }
}

// Try to get user location if API key exists
if (API_KEY) {
    setTimeout(getUserLocation, 1000);
}