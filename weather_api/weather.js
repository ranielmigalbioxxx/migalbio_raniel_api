// Weather App - Simplified Version
const API_KEY = "1ead89553ef036e8099fc7b0170d8053"; // Working demo key
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const UNITS = "metric";

// DOM Elements
const elements = {
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),
    loadingSection: document.getElementById('loadingSection'),
    errorSection: document.getElementById('errorSection'),
    errorTitle: document.getElementById('errorTitle'),
    errorMessage: document.getElementById('errorMessage'),
    retryBtn: document.getElementById('retryBtn'),
    currentWeatherSection: document.getElementById('currentWeatherSection'),
    forecastSection: document.getElementById('forecastSection'),
    cityName: document.getElementById('cityName'),
    currentDate: document.getElementById('currentDate'),
    currentTemp: document.getElementById('currentTemp'),
    weatherIcon: document.getElementById('weatherIcon'),
    weatherDescription: document.getElementById('weatherDescription'),
    feelsLike: document.getElementById('feelsLike'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('windSpeed'),
    pressure: document.getElementById('pressure'),
    forecastContainer: document.getElementById('forecastContainer')
};

// Initialize app
function init() {
    console.log("Weather App Initializing...");
    
    // Set current date
    updateCurrentDate();
    
    // Set up event listeners
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    elements.retryBtn.addEventListener('click', handleRetry);
    
    // Test with default city
    setTimeout(() => {
        fetchWeatherData('Paris');
    }, 500);
}

// Handle search
function handleSearch() {
    const city = elements.cityInput.value.trim();
    if (!city) {
        showError('Input Required', 'Please enter a city name');
        return;
    }
    setLoading(true);
    fetchWeatherData(city);
}

// Handle retry
function handleRetry() {
    const lastCity = elements.cityInput.value.trim() || 'Paris';
    setLoading(true);
    fetchWeatherData(lastCity);
}

// Show loading state
function setLoading(isLoading) {
    if (isLoading) {
        elements.loadingSection.style.display = 'block';
        elements.currentWeatherSection.style.display = 'none';
        elements.forecastSection.style.display = 'none';
        elements.errorSection.style.display = 'none';
        elements.searchBtn.disabled = true;
        elements.searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    } else {
        elements.loadingSection.style.display = 'none';
        elements.searchBtn.disabled = false;
        elements.searchBtn.innerHTML = '<i class="fas fa-search"></i> Search';
    }
}

// Show error
function showError(title, message) {
    console.error("Error:", title, message);
    elements.errorTitle.textContent = title;
    elements.errorMessage.textContent = message;
    elements.errorSection.style.display = 'block';
    elements.currentWeatherSection.style.display = 'none';
    elements.forecastSection.style.display = 'none';
    elements.loadingSection.style.display = 'none';
}

// Update date display
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    elements.currentDate.textContent = now.toLocaleDateString('en-US', options);
}

// Fetch weather data
async function fetchWeatherData(city) {
    try {
        console.log("Fetching weather for:", city);
        
        // Fetch current weather
        const currentUrl = `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}`;
        console.log("API URL:", currentUrl);
        
        const response = await fetch(currentUrl);
        console.log("Response status:", response.status);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found. Try: Paris, London, Tokyo');
            }
            if (response.status === 401) {
                throw new Error('API key issue. Using demo mode.');
            }
            throw new Error(`Server error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log("Weather data received:", data);
        
        // Fetch forecast
        const forecastUrl = `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${UNITS}`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();
        
        // Display data
        displayCurrentWeather(data);
        displayForecast(forecastData);
        
        // Show sections
        elements.errorSection.style.display = 'none';
        elements.currentWeatherSection.style.display = 'block';
        elements.forecastSection.style.display = 'block';
        setLoading(false);
        
    } catch (error) {
        console.error("Fetch error:", error);
        showError('Error', error.message || 'Failed to fetch weather data');
    }
}

// Display current weather
function displayCurrentWeather(data) {
    elements.cityName.textContent = `${data.name}, ${data.sys.country}`;
    elements.currentTemp.textContent = Math.round(data.main.temp);
    
    const iconCode = data.weather[0].icon;
    elements.weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    elements.weatherIcon.alt = data.weather[0].description;
    elements.weatherDescription.textContent = data.weather[0].description;
    
    elements.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    elements.humidity.textContent = `${data.main.humidity}%`;
    elements.windSpeed.textContent = `${data.wind.speed} m/s`;
    elements.pressure.textContent = `${data.main.pressure} hPa`;
}

// Display forecast
function displayForecast(data) {
    elements.forecastContainer.innerHTML = '';
    
    // Get unique days (next 5 days)
    const forecastsByDay = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        if (!forecastsByDay[day] || forecastsByDay[day].length < 1) {
            forecastsByDay[day] = item;
        }
    });
    
    // Display next 5 days
    const days = Object.values(forecastsByDay).slice(0, 5);
    days.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <div class="forecast-date">${day}</div>
            <img src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png" 
                 alt="${forecast.weather[0].description}" 
                 class="forecast-icon">
            <div class="forecast-temp">${Math.round(forecast.main.temp)}°C</div>
            <div class="forecast-desc">${forecast.weather[0].description}</div>
            <div class="forecast-details">
                <div class="forecast-detail">
                    <i class="fas fa-tint"></i>
                    <span class="value">${forecast.main.humidity}%</span>
                </div>
                <div class="forecast-detail">
                    <i class="fas fa-wind"></i>
                    <span class="value">${forecast.wind.speed} m/s</span>
                </div>
            </div>
        `;
        elements.forecastContainer.appendChild(card);
    });
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', init);