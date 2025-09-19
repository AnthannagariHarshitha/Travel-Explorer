// Replace with your actual API keys
const UNSPLASH_ACCESS_KEY = '3aUCwCntuHrHesVn13tms1G-tkrZU_YLOVeafoAJynY';
const OPENWEATHER_API_KEY = '1b6d3cd5ae87c2184abad080fee862ab';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const clearButton = document.getElementById('clear-button');
const loadingElement = document.getElementById('loading');
const mainContent = document.getElementById('main-content');
const errorElement = document.getElementById('error-message');
const errorMessageP = errorElement.querySelector('p');

const cityNameElement = document.getElementById('city-name');
const countryNameElement = document.getElementById('country-name');
const timezoneElement = document.getElementById('timezone');

const weatherDescriptionElement = document.getElementById('weather-description');
const temperatureElement = document.getElementById('temperature');
const humidityElement = document.getElementById('humidity');
const windSpeedElement = document.getElementById('wind-speed');
const weatherIconElement = document.getElementById('weather-icon');

const imageContainer = document.getElementById('image-container');

// Lightbox elements
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const closeLightboxBtn = document.getElementById('close-lightbox');

// Background element
const backgroundContainer = document.querySelector('.background-container');

// Set a default background image on load
const defaultBackground = 'https://source.unsplash.com/random/1920x1080?travel,nature,cityscape';
backgroundContainer.style.backgroundImage = `url('${defaultBackground}')`;

// Event Listener for search button
searchButton.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchData(city);
    } else {
        showError('Please enter a city or country name.');
    }
});

// Event Listener for clear button
clearButton.addEventListener('click', () => {
    clearSearch();
});

// Event Listener for 'Enter' key press
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchButton.click();
    }
});

// Function to fetch all data
async function fetchData(city) {
    showLoading();
    clearButton.classList.add('hidden'); // Hide clear button during search
    try {
        const [weatherData, photoData] = await Promise.all([
            fetchWeather(city),
            fetchPhotos(city)
        ]);
        
        displayData(weatherData, photoData, city);
        showContent();
        clearButton.classList.remove('hidden'); // Show clear button after successful search
    } catch (error) {
        console.error('Error fetching data:', error);
        if (error.message.includes('404')) {
            showError(`Could not find information for "${city}". Please check the spelling and try again.`);
        } else if (error.message.includes('401')) {
            showError('Invalid API key. Please check your OpenWeatherMap or Unsplash API keys.');
        } else {
            showError('An unexpected error occurred. Please try again later.');
        }
    }
}

// Function to fetch weather data from OpenWeatherMap API
async function fetchWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`${response.status}`);
    }
    return response.json();
}

// Function to fetch photos from Unsplash API
async function fetchPhotos(city) {
    const url = `https://api.unsplash.com/search/photos?query=${city}&client_id=${UNSPLASH_ACCESS_KEY}&per_page=9`;
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`${response.status}`);
    }
    return response.json();
}

// Function to display fetched data on the page
function displayData(weatherData, photoData, city) {
    // Set a new background image based on the city
    const backgroundUrl = `https://source.unsplash.com/1920x1080/?${city}`;
    backgroundContainer.style.backgroundImage = `url('${backgroundUrl}')`;
    
    // Display weather info
    cityNameElement.textContent = weatherData.name;
    countryNameElement.textContent = weatherData.sys.country;
    timezoneElement.textContent = ''; 
    
    weatherDescriptionElement.textContent = `Condition: ${weatherData.weather[0].description}`;
    temperatureElement.textContent = `Temperature: ${Math.round(weatherData.main.temp)}°C`;
    humidityElement.textContent = `Humidity: ${weatherData.main.humidity}%`;
    windSpeedElement.textContent = `Wind Speed: ${weatherData.wind.speed} m/s`;
    
    const iconCode = weatherData.weather[0].icon;
    weatherIconElement.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIconElement.alt = weatherData.weather[0].description;

    // Display photos
    imageContainer.innerHTML = ''; // Clear previous images
    if (photoData.results && photoData.results.length > 0) {
        photoData.results.forEach(photo => {
            const img = document.createElement('img');
            img.src = photo.urls.small;
            img.alt = photo.alt_description || `Image of ${weatherData.name}`;
            img.dataset.fullUrl = photo.urls.full; // Store full image URL
            img.addEventListener('click', openLightbox); // Add click event listener
            imageContainer.appendChild(img);
        });
    } else {
        imageContainer.innerHTML = '<p>No photos found for this location.</p>';
    }
}

// --- Lightbox Functions ---
function openLightbox(event) {
    const imageUrl = event.target.dataset.fullUrl;
    lightboxImage.src = imageUrl;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevents scrolling behind the lightbox
}

function closeLightbox() {
    lightbox.classList.add('hidden');
    document.body.style.overflow = 'auto'; // Restores scrolling
}

// Close the lightbox by clicking the close button or the image/background
closeLightboxBtn.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
    // Check if the click was on the lightbox itself, not the image
    if (e.target.id === 'lightbox' || e.target.id === 'lightbox-image') {
        closeLightbox();
    }
});

// Function to clear the search and return to the default state
function clearSearch() {
    cityInput.value = '';
    backgroundContainer.style.backgroundImage = `url('${defaultBackground}')`;
    mainContent.classList.add('hidden');
    errorElement.classList.add('hidden');
    clearButton.classList.add('hidden');
    // You could also add a welcome message back here if you wanted.
}

// UI state functions
function showLoading() {
    loadingElement.classList.remove('hidden');
    mainContent.classList.add('hidden');
    errorElement.classList.add('hidden');
}

function showContent() {
    loadingElement.classList.add('hidden');
    mainContent.classList.remove('hidden');
    errorElement.classList.add('hidden');
}

function showError(message) {
    loadingElement.classList.add('hidden');
    mainContent.classList.add('hidden');
    errorElement.classList.remove('hidden');
    errorMessageP.textContent = message;
}