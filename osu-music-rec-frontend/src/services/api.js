const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Centralized API Service Layer communicating with the Python FastAPI backend.
 */
export const apiService = {
  getBaseUrl() {
    return API_BASE_URL;
  },

  async searchBeatmaps(query = '') {
    try {
      const response = await fetch(`${API_BASE_URL}/beatmaps/search?q=${encodeURIComponent(query)}`);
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
      const response = await fetch(`${API_BASE_URL}/recommendations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      const response = await fetch(`${API_BASE_URL}/downloads`);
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
      const response = await fetch(`${API_BASE_URL}/downloads/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      const response = await fetch(`${API_BASE_URL}/settings`);
      if (!response.ok) {
        throw new Error(`Failed to fetch settings: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('getSettings error:', error);
      return {
        theme: 'minimalist-dark',
        downloadPath: 'C:/Users/osu/Songs/Downloads',
        apiBaseUrl: 'http://localhost:8000/api',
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
      const response = await fetch(`${API_BASE_URL}/settings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
      const response = await fetch(`${cleanUrl}/health`);
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(error.message || 'Could not reach FastAPI server at the provided URL.', { cause: error });
    }
  },
};
