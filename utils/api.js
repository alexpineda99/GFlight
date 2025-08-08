import axios from 'axios';

const API_BASE_URL = 'https://sky-scrapper.p.rapidapi.com/api/v2/flights/searchFlights';
const API_KEY = 'a44bfe098amsh6d42b41fb3327f2p175178jsnddfa013c1fe2';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': 'sky-scrapper.p.rapidapi.com'
    }
});

/**
 * Search airports by query
 * @param {string} query - Search term for airports
 * @returns {Promise} - Promise with airport data
 */
export const searchAirports = async (query) => {
    try {
        const response = await api.get('/searchAirport', {
            params: { query }
        });
        return response.data.data;
    } catch (error) {
        console.error('Error searching airports:', error);
        throw error;
    }
};

/**
 * Get nearby airports by coordinates
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise} - Promise with nearby airports data
 */
export const getNearbyAirports = async (lat, lng) => {
    try {
        const response = await api.get('/getNearByAirports', {
            params: { lat, lng }
        });
        return response.data.data;
    } catch (error) {
        console.error('Error fetching nearby airports:', error);
        throw error;
    }
};

/**
 * Search flights
 * @param {object} params - Flight search parameters
 * @returns {Promise} - Promise with flight data
 */
export const searchFlights = async (params) => {
      if (!VALID_SORT_VALUES.includes(params.sortBy?.toLowerCase())) {
    throw new Error(`Invalid sortBy value. Valid options: ${VALID_SORT_VALUES.join(', ')}`);
  }
    try {
        // Ensure required parameters are included
        const fullParams = {
            ...params,
            currency: params.currency || 'USD',
            market: params.market || 'en-US',
            countryCode: params.countryCode || 'US'
        };

        console.log("Final API request params:", fullParams);
        const response = await api.get('/searchFlights', { params: fullParams });

        // Debug raw response
        console.log("Raw API response:", response.data);

        // Return consistent structure
        return {
            status: response.data?.status !== false,
            data: response.data?.data || response.data,
            message: response.data?.message || null
        };

    } catch (error) {
        console.error("Full API error:", {
            config: error.config,
            response: error.response?.data,
            status: error.response?.status
        });
        throw error;
    }
};

/**
 * Get flight details
 * @param {string} flightId - Flight ID
 * @returns {Promise} - Promise with flight details
 */
export const getFlightDetails = async (flightId) => {
    try {
        const response = await api.get('/getFlightDetails', {
            params: { flightId }
        });
        return response.data.data;
    } catch (error) {
        console.error('Error fetching flight details:', error);
        throw error;
    }
};