let cachedBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
let cachedAuthToken = null;

async function initApiConfig() {
  if (window.electronAPI && window.electronAPI.getBackendConfig) {
    try {
      const config = await window.electronAPI.getBackendConfig();
      if (config && config.baseUrl) {
        cachedBaseUrl = config.baseUrl;
        cachedAuthToken = config.authToken;
      }
    } catch (err) {
      console.warn('Failed to load Electron backend config, falling back to default:', err);
    }
  }
}

// Initialize immediately
initApiConfig();

function getHeaders(customHeaders = {}) {
  const headers = { 'Content-Type': 'application/json', ...customHeaders };
  if (cachedAuthToken) {
    headers['X-Backend-Auth-Token'] = cachedAuthToken;
  }
  return headers;
}

/**
 * Centralized API Service Layer communicating with the Python FastAPI backend.
 */
export const apiService = {
  getBaseUrl() {
    return cachedBaseUrl;
  },

  async searchBeatmaps(query = '') {
    try {
      const response = await fetch(`${cachedBaseUrl}/beatmaps/search?q=${encodeURIComponent(query)}`, {
        headers: getHeaders(),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Search failed with status ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(error.message || 'Failed to connect to FastAPI backend for beatmap search.', { cause: error });
    }
  },

  async getRecommendations(referenceSong, filters) {
    try {
      const response = await fetch(`${cachedBaseUrl}/recommendations`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          referenceSong,
          filters,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Recommendation generation failed with status ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(error.message || 'Failed to connect to FastAPI backend for recommendations.', { cause: error });
    }
  },

  async getDownloads() {
    try {
      const response = await fetch(`${cachedBaseUrl}/downloads`, {
        headers: getHeaders(),
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch downloads: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('getDownloads error:', error);
      return [];
    }
  },

  async queueDownload(song) {
    try {
      const response = await fetch(`${cachedBaseUrl}/downloads/start`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(song),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Download queue failed with status ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(error.message || 'Failed to queue download on FastAPI backend.', { cause: error });
    }
  },

  async getSettings() {
    try {
      const response = await fetch(`${cachedBaseUrl}/settings`, {
        headers: getHeaders(),
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch settings: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('getSettings error:', error);
      return {
        theme: 'minimalist-dark',
        downloadPath: 'C:/Users/osu/Songs/Downloads',
        apiBaseUrl: cachedBaseUrl,
        defaultMinSimilarity: 75,
        weightBpm: 30,
        weightTags: 25,
        weightGenre: 20,
        weightDifficulty: 25,
        autoCacheClear: true,
        maxCacheSizeGb: 5,
      };
    }
  },

  async saveSettings(settings) {
    try {
      const response = await fetch(`${cachedBaseUrl}/settings`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        throw new Error(`Failed to save settings: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(error.message || 'Failed to save settings to FastAPI backend.', { cause: error });
    }
  },

  async testConnection(apiBaseUrl) {
    try {
      const cleanUrl = apiBaseUrl.endsWith('/api') ? apiBaseUrl : `${apiBaseUrl.replace(/\/$/, '')}/api`;
      const response = await fetch(`${cleanUrl}/health`, {
        headers: getHeaders(),
      });
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(error.message || 'Could not reach FastAPI server at the provided URL.', { cause: error });
    }
  },
};
