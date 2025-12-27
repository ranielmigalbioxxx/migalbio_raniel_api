// Configuration for PhoneDB API - Working alternative
const API_CONFIG = {
    // PhoneDB API endpoints (working API)
    BASE_URL: 'https://api-mobilespecs.azharimm.site/v2',
    
    // Alternative backup API endpoints
    BACKUP_URLS: [
        'https://api-mobilespecs.azharimm.site/v2',
        'https://api-mobilespecs.azharimm.dev/v2'
    ],
    
    // API Endpoints
    ENDPOINTS: {
        LATEST_PHONES: '/latest',
        BRANDS: '/brands',
        PHONES_BY_BRAND: '/brands', // Will append /{brand_slug}
        PHONE_DETAILS: '/' // Will append {phone_slug}
    },
    
    // Mock data as fallback if API fails
    USE_MOCK_DATA: false,
    
    // API request settings
    REQUEST_TIMEOUT: 15000, // 15 seconds
    MAX_RETRIES: 3,
    
    // Featured brands for initial display
    FEATURED_BRANDS: ['apple', 'samsung', 'google', 'oneplus', 'xiaomi', 'huawei']
};

// Sample mock data for fallback (in case API is completely down)
const MOCK_PHONES = [
    {
        slug: 'iphone-14-pro-max-11753',
        phone_name: 'iPhone 14 Pro Max',
        brand: 'Apple',
        image: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14-pro-max.jpg',
        detail: 'https://api-mobilespecs.azharimm.site/v2/iphone-14-pro-max-11753',
        phone_images: ['https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14-pro-max.jpg']
    },
    {
        slug: 'samsung-galaxy-s23-ultra-12041',
        phone_name: 'Samsung Galaxy S23 Ultra',
        brand: 'Samsung',
        image: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s23-ultra-5g.jpg',
        detail: 'https://api-mobilespecs.azharimm.site/v2/samsung-galaxy-s23-ultra-12041',
        phone_images: ['https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s23-ultra-5g.jpg']
    },
    {
        slug: 'google-pixel-7-pro-11732',
        phone_name: 'Google Pixel 7 Pro',
        brand: 'Google',
        image: 'https://fdn2.gsmarena.com/vv/bigpic/google-pixel-7-pro.jpg',
        detail: 'https://api-mobilespecs.azharimm.site/v2/google-pixel-7-pro-11732',
        phone_images: ['https://fdn2.gsmarena.com/vv/bigpic/google-pixel-7-pro.jpg']
    },
    {
        slug: 'oneplus-11-5g-12025',
        phone_name: 'OnePlus 11 5G',
        brand: 'OnePlus',
        image: 'https://fdn2.gsmarena.com/vv/bigpic/oneplus-11-5g.jpg',
        detail: 'https://api-mobilespecs.azharimm.site/v2/oneplus-11-5g-12025',
        phone_images: ['https://fdn2.gsmarena.com/vv/bigpic/oneplus-11-5g.jpg']
    },
    {
        slug: 'xiaomi-13-pro-12069',
        phone_name: 'Xiaomi 13 Pro',
        brand: 'Xiaomi',
        image: 'https://fdn2.gsmarena.com/vv/bigpic/xiaomi-13-pro.jpg',
        detail: 'https://api-mobilespecs.azharimm.site/v2/xiaomi-13-pro-12069',
        phone_images: ['https://fdn2.gsmarena.com/vv/bigpic/xiaomi-13-pro.jpg']
    }
];

const MOCK_BRANDS = [
    { brand_id: 1, brand_name: 'Apple', brand_slug: 'apple', device_count: 87 },
    { brand_id: 2, brand_name: 'Samsung', brand_slug: 'samsung', device_count: 1421 },
    { brand_id: 3, brand_name: 'Google', brand_slug: 'google', device_count: 32 },
    { brand_id: 4, brand_name: 'OnePlus', brand_slug: 'oneplus', device_count: 56 },
    { brand_id: 5, brand_name: 'Xiaomi', brand_slug: 'xiaomi', device_count: 892 },
    { brand_id: 6, brand_name: 'Huawei', brand_slug: 'huawei', device_count: 456 },
    { brand_id: 7, brand_name: 'Oppo', brand_slug: 'oppo', device_count: 345 },
    { brand_id: 8, brand_name: 'Vivo', brand_slug: 'vivo', device_count: 234 },
    { brand_id: 9, brand_name: 'Realme', brand_slug: 'realme', device_count: 123 },
    { brand_id: 10, brand_name: 'Motorola', brand_slug: 'motorola', device_count: 567 }
];

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API_CONFIG, MOCK_PHONES, MOCK_BRANDS };
}