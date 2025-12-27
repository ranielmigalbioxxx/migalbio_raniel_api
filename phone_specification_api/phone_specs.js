// PhoneSpec Finder Application v2.0
// Updated with working PhoneDB API

// API Documentation Reference:
// Base URL: https://api-mobilespecs.azharimm.site/v2
// Endpoints used:
// 1. GET /latest - Get latest phones
// 2. GET /brands - Get all brands
// 3. GET /brands/{brand_slug} - Get phones by brand
// 4. GET /{phone_slug} - Get phone details
// No authentication required

// Global variables
let allPhones = [];
let allBrands = [];
let currentSearchTerm = '';
let currentBrandFilter = '';
let currentSort = 'latest';
let isUsingMockData = false;

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resetBtn = document.getElementById('resetBtn');
const brandFilter = document.getElementById('brandFilter');
const sortFilter = document.getElementById('sortFilter');
const phonesGrid = document.getElementById('phonesGrid');
const resultsHeader = document.getElementById('resultsHeader');
const resultsTitle = document.getElementById('resultsTitle');
const resultsCount = document.getElementById('resultsCount');
const noResults = document.getElementById('noResults');
const loadingSection = document.getElementById('loadingSection');
const errorSection = document.getElementById('errorSection');
const errorMessage = document.getElementById('errorMessage');
const detailsModal = document.getElementById('detailsModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const modalOverlay = document.getElementById('modalOverlay');
const retryBtn = document.getElementById('retryBtn');
const browseAllBtn = document.getElementById('browseAllBtn');
const totalPhonesElement = document.getElementById('totalPhones');
const totalBrandsElement = document.getElementById('totalBrands');

/**
 * Initialize the application
 */
async function init() {
    showLoading();
    
    try {
        // First try to load from the main API
        await loadInitialData();
        
        hideLoading();
        setupEventListeners();
        
        // Display initial phones
        displayPhones(allPhones);
        updateStats();
        
        // Show success message if using mock data
        if (isUsingMockData) {
            showInfoMessage('Using demo data. The live API might be temporarily unavailable.');
        }
        
    } catch (error) {
        hideLoading();
        showError('Failed to initialize application. Please refresh the page.');
        console.error('Initialization error:', error);
    }
}

/**
 * Load initial data with fallback mechanisms
 */
async function loadInitialData() {
    try {
        // Try to load from API first
        await Promise.all([
            loadLatestPhones(),
            loadBrands()
        ]);
        
        isUsingMockData = false;
        
    } catch (apiError) {
        console.warn('API failed, using mock data:', apiError);
        
        // Fallback to mock data
        allPhones = MOCK_PHONES;
        allBrands = MOCK_BRANDS;
        isUsingMockData = true;
        
        // Populate brand filter with mock data
        populateBrandFilter();
    }
}

/**
 * Load latest phones from API
 */
async function loadLatestPhones() {
    try {
        const response = await fetchWithRetry(
            `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.LATEST_PHONES}`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Handle different API response structures
        if (data.data && data.data.phones) {
            allPhones = data.data.phones || [];
        } else if (Array.isArray(data)) {
            allPhones = data;
        } else if (data.phones) {
            allPhones = data.phones;
        } else {
            allPhones = [];
        }
        
        console.log(`Loaded ${allPhones.length} phones from API`);
        
    } catch (error) {
        console.error('Error loading phones:', error);
        throw error;
    }
}

/**
 * Load all brands from API
 */
async function loadBrands() {
    try {
        const response = await fetchWithRetry(
            `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.BRANDS}`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Handle different API response structures
        if (data.data) {
            allBrands = data.data || [];
        } else if (Array.isArray(data)) {
            allBrands = data;
        } else {
            allBrands = [];
        }
        
        populateBrandFilter();
        console.log(`Loaded ${allBrands.length} brands from API`);
        
    } catch (error) {
        console.error('Error loading brands:', error);
        throw error;
    }
}

/**
 * Populate brand filter dropdown
 */
function populateBrandFilter() {
    brandFilter.innerHTML = '<option value="">All Brands</option>';
    
    // Sort brands alphabetically
    const sortedBrands = [...allBrands].sort((a, b) => 
        (a.brand_name || a.name || '').localeCompare(b.brand_name || b.name || '')
    );
    
    sortedBrands.forEach(brand => {
        const option = document.createElement('option');
        option.value = brand.brand_slug || brand.slug || brand.brand_id;
        option.textContent = brand.brand_name || brand.name || 'Unknown Brand';
        
        // Highlight featured brands
        if (API_CONFIG.FEATURED_BRANDS.includes(option.value)) {
            option.style.fontWeight = '600';
        }
        
        brandFilter.appendChild(option);
    });
}

/**
 * Setup event listeners for user interactions
 */
function setupEventListeners() {
    // Search button click
    searchBtn.addEventListener('click', performSearch);
    
    // Reset button click
    resetBtn.addEventListener('click', resetFilters);
    
    // Enter key in search input
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Real-time search as user types (with debounce)
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentSearchTerm = e.target.value.trim();
            filterAndDisplayPhones();
        }, 300);
    });
    
    // Brand filter change
    brandFilter.addEventListener('change', (e) => {
        currentBrandFilter = e.target.value;
        filterAndDisplayPhones();
    });
    
    // Sort filter change
    sortFilter.addEventListener('change', (e) => {
        currentSort = e.target.value;
        filterAndDisplayPhones();
    });
    
    // Modal close buttons
    closeModal.addEventListener('click', hideModal);
    modalOverlay.addEventListener('click', hideModal);
    
    // Escape key to close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !detailsModal.classList.contains('hidden')) {
            hideModal();
        }
    });
    
    // Retry button
    retryBtn.addEventListener('click', () => {
        errorSection.classList.add('hidden');
        init();
    });
    
    // Browse all button
    browseAllBtn.addEventListener('click', () => {
        resetFilters();
        searchInput.focus();
    });
}

/**
 * Perform search with current filters
 */
function performSearch() {
    const validation = validateSearchInput(searchInput.value);
    if (!validation.isValid) {
        showError(validation.message);
        return;
    }
    
    currentSearchTerm = validation.value;
    filterAndDisplayPhones();
}

/**
 * Reset all filters and search
 */
function resetFilters() {
    searchInput.value = '';
    brandFilter.value = '';
    sortFilter.value = 'latest';
    currentSearchTerm = '';
    currentBrandFilter = '';
    currentSort = 'latest';
    
    // Display all phones
    displayPhones(allPhones);
    resultsTitle.textContent = 'Latest Phones';
}

/**
 * Filter phones based on search term, brand, and sort
 */
function filterAndDisplayPhones() {
    let filteredPhones = [...allPhones];
    
    // Apply search filter
    if (currentSearchTerm) {
        const searchLower = currentSearchTerm.toLowerCase();
        filteredPhones = filteredPhones.filter(phone => {
            const phoneName = (phone.phone_name || phone.name || '').toLowerCase();
            const brandName = (phone.brand || '').toLowerCase();
            return phoneName.includes(searchLower) || brandName.includes(searchLower);
        });
    }
    
    // Apply brand filter
    if (currentBrandFilter) {
        filteredPhones = filteredPhones.filter(phone => {
            const brandSlug = phone.brand_slug || phone.brand?.toLowerCase() || '';
            return brandSlug === currentBrandFilter;
        });
    }
    
    // Apply sorting
    filteredPhones = sortPhones(filteredPhones, currentSort);
    
    // Display results
    displayPhones(filteredPhones);
}

/**
 * Sort phones based on selected criteria
 */
function sortPhones(phones, sortType) {
    const sorted = [...phones];
    
    switch (sortType) {
        case 'name':
            return sorted.sort((a, b) => 
                (a.phone_name || a.name || '').localeCompare(b.phone_name || b.name || '')
            );
            
        case 'popularity':
            // Using hits or release date as popularity metric
            return sorted.sort((a, b) => {
                const aDate = new Date(a.release_date || 0);
                const bDate = new Date(b.release_date || 0);
                return bDate - aDate;
            });
            
        case 'latest':
        default:
            // Sort by release date or slug (assuming newer phones have higher IDs)
            return sorted.sort((a, b) => {
                const aDate = new Date(a.release_date || 0);
                const bDate = new Date(b.release_date || 0);
                if (bDate - aDate !== 0) return bDate - aDate;
                return (b.slug || '').localeCompare(a.slug || '');
            });
    }
}

/**
 * Display phones in the grid
 */
function displayPhones(phones) {
    // Update results header
    if (phones.length > 0) {
        resultsHeader.classList.remove('hidden');
        
        let title = 'Latest Phones';
        if (currentSearchTerm) {
            title = `Results for "${currentSearchTerm}"`;
        } else if (currentBrandFilter) {
            const brand = allBrands.find(b => 
                (b.brand_slug || b.slug || b.brand_id) === currentBrandFilter
            );
            title = brand ? `${brand.brand_name || brand.name} Phones` : 'Phones by Brand';
        }
        
        resultsTitle.textContent = title;
        resultsCount.textContent = `${phones.length} phone${phones.length !== 1 ? 's' : ''} found`;
        
        noResults.classList.add('hidden');
    } else {
        resultsHeader.classList.add('hidden');
        noResults.classList.remove('hidden');
    }
    
    // Clear grid
    phonesGrid.innerHTML = '';
    
    // Create phone cards
    phones.forEach(phone => {
        const phoneCard = createPhoneCard(phone);
        phonesGrid.appendChild(phoneCard);
    });
}

/**
 * Create a phone card element
 */
function createPhoneCard(phone) {
    const card = document.createElement('div');
    card.className = 'phone-card';
    card.dataset.slug = phone.slug || phone.phone_name?.toLowerCase().replace(/\s+/g, '-');
    
    // Get phone data
    const phoneName = phone.phone_name || phone.name || 'Unknown Phone';
    const brand = phone.brand || 'Unknown Brand';
    const image = phone.image || phone.phone_images?.[0] || 'https://via.placeholder.com/200x200?text=No+Image';
    const releaseDate = phone.release_date || 'N/A';
    const dimension = phone.dimension || phone.body?.dimensions || 'N/A';
    const storage = phone.storage || phone.memory?.internal || 'N/A';
    const os = phone.os || phone.platform?.os || 'N/A';
    
    // Create card content
    card.innerHTML = `
        <div class="phone-image">
            <img src="${image}" 
                 alt="${phoneName}"
                 onerror="this.src='https://via.placeholder.com/200x200?text=No+Image'">
        </div>
        <div class="phone-info">
            <h3 class="phone-name">${phoneName}</h3>
            <div class="phone-brand">
                <i class="fas fa-tag"></i>
                ${brand}
            </div>
            <div class="phone-specs">
                <div class="spec-item">
                    <span class="spec-label">Release</span>
                    <span class="spec-value">${formatDate(releaseDate)}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Dimensions</span>
                    <span class="spec-value">${dimension}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Storage</span>
                    <span class="spec-value">${storage}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">OS</span>
                    <span class="spec-value">${os}</span>
                </div>
            </div>
            <button class="view-details-btn" onclick="showPhoneDetails('${card.dataset.slug}')">
                <i class="fas fa-info-circle"></i> View Details
            </button>
        </div>
    `;
    
    return card;
}

/**
 * Fetch and display phone details
 */
async function showPhoneDetails(phoneSlug) {
    showLoading();
    
    try {
        let phoneDetails;
        
        if (isUsingMockData) {
            // Use mock data for details
            phoneDetails = getMockPhoneDetails(phoneSlug);
        } else {
            // Fetch from API
            phoneDetails = await fetchPhoneDetails(phoneSlug);
        }
        
        displayPhoneDetails(phoneDetails);
        hideLoading();
        showModal();
        
    } catch (error) {
        hideLoading();
        showError('Failed to load phone details. Please try again.');
        console.error('Error loading phone details:', error);
    }
}

/**
 * Fetch detailed phone information from API
 */
async function fetchPhoneDetails(phoneSlug) {
    try {
        const response = await fetchWithRetry(
            `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PHONE_DETAILS}${phoneSlug}`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }
        );
        
        if (!response.ok) {
            throw new Error(`API returned ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.data) {
            return data.data;
        } else if (data) {
            return data;
        } else {
            throw new Error('Invalid API response structure');
        }
        
    } catch (error) {
        console.error('Error fetching phone details:', error);
        throw error;
    }
}

/**
 * Get mock phone details for demo
 */
function getMockPhoneDetails(phoneSlug) {
    const mockDetails = {
        slug: phoneSlug,
        phone_name: phoneSlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
        brand: phoneSlug.includes('iphone') ? 'Apple' : 
               phoneSlug.includes('samsung') ? 'Samsung' :
               phoneSlug.includes('google') ? 'Google' :
               phoneSlug.includes('oneplus') ? 'OnePlus' :
               phoneSlug.includes('xiaomi') ? 'Xiaomi' : 'Unknown Brand',
        image: 'https://via.placeholder.com/300x300?text=Phone+Image',
        release_date: '2023',
        dimension: '160.8 x 78.1 x 7.9 mm',
        storage: '128GB/256GB/512GB',
        os: 'Android 13 / iOS 16',
        specifications: [
            {
                title: 'Network',
                specs: [
                    { key: 'Technology', val: 'GSM / CDMA / HSPA / EVDO / LTE / 5G' }
                ]
            },
            {
                title: 'Display',
                specs: [
                    { key: 'Type', val: 'Super Retina XDR OLED' },
                    { key: 'Size', val: '6.7 inches' },
                    { key: 'Resolution', val: '2796 x 1290 pixels' }
                ]
            },
            {
                title: 'Platform',
                specs: [
                    { key: 'OS', val: 'iOS 16' },
                    { key: 'Chipset', val: 'Apple A16 Bionic' },
                    { key: 'CPU', val: 'Hexa-core' }
                ]
            },
            {
                title: 'Memory',
                specs: [
                    { key: 'Internal', val: '128GB 6GB RAM, 256GB 6GB RAM, 512GB 6GB RAM' }
                ]
            },
            {
                title: 'Main Camera',
                specs: [
                    { key: 'Triple', val: '48 MP + 12 MP + 12 MP' },
                    { key: 'Features', val: 'Dual-LED dual-tone flash, HDR' },
                    { key: 'Video', val: '4K@60fps, 1080p@240fps' }
                ]
            },
            {
                title: 'Battery',
                specs: [
                    { key: 'Type', val: 'Li-Ion 4323 mAh, non-removable' },
                    { key: 'Charging', val: 'Fast charging, MagSafe wireless charging' }
                ]
            }
        ]
    };
    
    return mockDetails;
}

/**
 * Display phone details in modal
 */
function displayPhoneDetails(phone) {
    modalTitle.textContent = phone.phone_name || phone.name || 'Phone Details';
    
    // Create specifications HTML
    const specsHtml = createSpecificationsHTML(phone);
    
    modalBody.innerHTML = `
        <div class="phone-image">
            <img src="${phone.image || phone.phone_images?.[0] || 'https://via.placeholder.com/300x300?text=No+Image'}" 
                 alt="${phone.phone_name || phone.name}"
                 onerror="this.src='https://via.placeholder.com/300x300?text=No+Image'">
        </div>
        
        ${specsHtml}
    `;
}

/**
 * Create HTML for phone specifications
 */
function createSpecificationsHTML(phone) {
    let html = '<div class="specs-grid">';
    
    // Basic Information
    const basicInfo = [
        { label: 'Brand', value: phone.brand },
        { label: 'Model', value: phone.phone_name || phone.name },
        { label: 'Release Date', value: formatDate(phone.release_date) },
        { label: 'Dimensions', value: phone.dimension || phone.body?.dimensions },
        { label: 'Weight', value: phone.body?.weight },
        { label: 'Build', value: phone.body?.build }
    ].filter(info => info.value);
    
    if (basicInfo.length > 0) {
        html += `
            <div class="spec-group">
                <h3><i class="fas fa-info-circle"></i> Basic Info</h3>
                <ul>
                    ${basicInfo.map(info => `
                        <li>
                            <span class="spec-label-modal">${info.label}:</span>
                            <span class="spec-value-modal">${info.value}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    
    // Display Information
    const displayInfo = [
        { label: 'Type', value: phone.display?.type },
        { label: 'Size', value: phone.display?.size },
        { label: 'Resolution', value: phone.display?.resolution },
        { label: 'Protection', value: phone.display?.protection }
    ].filter(info => info.value);
    
    if (displayInfo.length > 0) {
        html += `
            <div class="spec-group">
                <h3><i class="fas fa-tv"></i> Display</h3>
                <ul>
                    ${displayInfo.map(info => `
                        <li>
                            <span class="spec-label-modal">${info.label}:</span>
                            <span class="spec-value-modal">${info.value}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    
    // Platform Information
    const platformInfo = [
        { label: 'OS', value: phone.os || phone.platform?.os },
        { label: 'Chipset', value: phone.platform?.chipset },
        { label: 'CPU', value: phone.platform?.cpu },
        { label: 'GPU', value: phone.platform?.gpu }
    ].filter(info => info.value);
    
    if (platformInfo.length > 0) {
        html += `
            <div class="spec-group">
                <h3><i class="fas fa-microchip"></i> Platform</h3>
                <ul>
                    ${platformInfo.map(info => `
                        <li>
                            <span class="spec-label-modal">${info.label}:</span>
                            <span class="spec-value-modal">${info.value}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    
    // Memory Information
    const memoryInfo = [
        { label: 'Internal Storage', value: phone.storage || phone.memory?.internal },
        { label: 'RAM', value: phone.memory?.ram },
        { label: 'Card Slot', value: phone.memory?.card_slot }
    ].filter(info => info.value);
    
    if (memoryInfo.length > 0) {
        html += `
            <div class="spec-group">
                <h3><i class="fas fa-hdd"></i> Memory</h3>
                <ul>
                    ${memoryInfo.map(info => `
                        <li>
                            <span class="spec-label-modal">${info.label}:</span>
                            <span class="spec-value-modal">${info.value}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    
    // Battery Information
    const batteryInfo = [
        { label: 'Type', value: phone.battery?.type },
        { label: 'Capacity', value: phone.battery?.capacity },
        { label: 'Charging', value: phone.battery?.charging }
    ].filter(info => info.value);
    
    if (batteryInfo.length > 0) {
        html += `
            <div class="spec-group">
                <h3><i class="fas fa-battery-full"></i> Battery</h3>
                <ul>
                    ${batteryInfo.map(info => `
                        <li>
                            <span class="spec-label-modal">${info.label}:</span>
                            <span class="spec-value-modal">${info.value}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    
    // If we have specifications array, use it
    if (phone.specifications && Array.isArray(phone.specifications)) {
        phone.specifications.forEach(specGroup => {
            if (specGroup.specs && specGroup.specs.length > 0) {
                html += `
                    <div class="spec-group">
                        <h3><i class="fas fa-${getSpecGroupIcon(specGroup.title)}"></i> ${specGroup.title}</h3>
                        <ul>
                            ${specGroup.specs.map(spec => `
                                <li>
                                    <span class="spec-label-modal">${spec.key}:</span>
                                    <span class="spec-value-modal">${formatSpecValue(spec.val)}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
            }
        });
    }
    
    html += '</div>';
    return html;
}

/**
 * Get appropriate icon for specification group
 */
function getSpecGroupIcon(title) {
    const icons = {
        'Network': 'wifi',
        'Body': 'mobile-alt',
        'Display': 'tv',
        'Platform': 'microchip',
        'Memory': 'hdd',
        'Main Camera': 'camera',
        'Selfie camera': 'user',
        'Sound': 'volume-up',
        'Comms': 'bluetooth',
        'Features': 'star',
        'Battery': 'battery-full',
        'Misc': 'ellipsis-h'
    };
    
    return icons[title] || 'cog';
}

/**
 * Format specification value for display
 */
function formatSpecValue(value) {
    if (Array.isArray(value)) {
        return value.join(', ');
    }
    return value || 'N/A';
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            // If it's just a year
            if (/^\d{4}$/.test(dateString)) {
                return dateString;
            }
            return dateString;
        }
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch (error) {
        return dateString;
    }
}

/**
 * Show modal with phone details
 */
function showModal() {
    detailsModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

/**
 * Hide modal
 */
function hideModal() {
    detailsModal.classList.add('hidden');
    document.body.style.overflow = '';
}

/**
 * Show loading state
 */
function showLoading() {
    loadingSection.classList.remove('hidden');
    searchBtn.disabled = true;
    searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Searching...';
}

/**
 * Hide loading state
 */
function hideLoading() {
    loadingSection.classList.add('hidden');
    searchBtn.disabled = false;
    searchBtn.innerHTML = '<i class="fas fa-search"></i> Search';
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.querySelector('p').textContent = message;
    errorSection.classList.remove('hidden');
    
    // Auto-hide error after 8 seconds
    setTimeout(() => {
        if (!errorSection.classList.contains('hidden')) {
            errorSection.classList.add('hidden');
        }
    }, 8000);
}

/**
 * Show info message (non-error)
 */
function showInfoMessage(message) {
    errorMessage.querySelector('h3').textContent = 'Information';
    errorMessage.querySelector('p').textContent = message;
    errorMessage.querySelector('i').className = 'fas fa-info-circle';
    errorMessage.style.background = '#e6f7ff';
    errorMessage.style.borderColor = '#91d5ff';
    errorMessage.style.color = '#0050b3';
    
    errorSection.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (!errorSection.classList.contains('hidden')) {
            errorSection.classList.add('hidden');
        }
    }, 5000);
}

/**
 * Update statistics display
 */
function updateStats() {
    totalPhonesElement.textContent = allPhones.length;
    totalBrandsElement.textContent = allBrands.length;
}

/**
 * Fetch with retry and timeout utility
 */
async function fetchWithRetry(url, options = {}, retries = API_CONFIG.MAX_RETRIES) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fetchWithTimeout(url, options);
        } catch (error) {
            if (i === retries - 1) throw error;
            
            // Wait before retrying (exponential backoff)
            const delay = Math.pow(2, i) * 1000;
            console.log(`Retry ${i + 1}/${retries} after ${delay}ms`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    throw new Error('Max retries exceeded');
}

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(url, options = {}) {
    const { timeout = API_CONFIG.REQUEST_TIMEOUT } = options;
    
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);
    
    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(id);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return response;
    } catch (error) {
        clearTimeout(id);
        if (error.name === 'AbortError') {
            throw new Error(`Request timeout after ${timeout}ms`);
        } else if (error.message.includes('Failed to fetch')) {
            throw new Error('Network error: Unable to connect to the API server. Please check your internet connection.');
        }
        throw error;
    }
}

/**
 * Input validation for search
 */
function validateSearchInput(input) {
    // Trim whitespace
    const trimmed = input.trim();
    
    // Check for empty input (allowed for browsing)
    if (trimmed === '') {
        return { isValid: true, value: trimmed };
    }
    
    // Check for excessive length
    if (trimmed.length > 100) {
        return { isValid: false, message: 'Search term is too long (max 100 characters)' };
    }
    
    // Check for potentially harmful characters
    const harmfulPattern = /[<>{}[\]]/;
    if (harmfulPattern.test(trimmed)) {
        return { isValid: false, message: 'Invalid characters in search term' };
    }
    
    return { isValid: true, value: trimmed };
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Add input validation feedback
    searchInput.addEventListener('input', (e) => {
        const validation = validateSearchInput(e.target.value);
        if (!validation.isValid && e.target.value.trim()) {
            searchInput.style.borderColor = '#fc8181';
        } else {
            searchInput.style.borderColor = '#e2e8f0';
        }
    });
    
    // Start the application
    init();
});