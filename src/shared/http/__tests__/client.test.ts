import { TokenStore } from '../../auth/token.store';
import { HTTPClient } from '../client';

// Mock the TokenStore
jest.mock('../../auth/token.store');
const mockTokenStore = TokenStore as jest.Mocked<typeof TokenStore>;

// Mock fetch
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

// Mock window.location
const mockLocation = {
  href: '',
};

// Create a mock for window object
(global as any).window = {
  location: mockLocation,
};

describe('HTTPClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocation.href = '';
  });

  describe('request method', () => {
    it('should inject token when available', async () => {
      // Arrange
      const mockToken = 'test-token';
      mockTokenStore.getToken.mockReturnValue(mockToken);
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: 'test' }),
      } as Response);

      // Act
      await HTTPClient.request('/test');

      // Assert
      expect(mockFetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken}`,
        },
      });
    });

    it('should not inject Authorization header when no token available', async () => {
      // Arrange
      mockTokenStore.getToken.mockReturnValue(null);
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: 'test' }),
      } as Response);

      // Act
      await HTTPClient.request('/test');

      // Assert
      expect(mockFetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
        },
      });
    });

    it('should handle 401 responses with automatic logout', async () => {
      // Arrange
      mockTokenStore.getToken.mockReturnValue('expired-token');
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
      } as Response);

      // Act & Assert
      await expect(HTTPClient.request('/test')).rejects.toThrow('Unauthorized');
      expect(mockTokenStore.clearToken).toHaveBeenCalled();
      expect(mockLocation.href).toBe('/login');
    });

    it('should handle other HTTP errors without logout', async () => {
      // Arrange
      mockTokenStore.getToken.mockReturnValue('valid-token');
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      } as Response);

      // Act & Assert
      await expect(HTTPClient.request('/test')).rejects.toThrow(
        'HTTP 500: Internal Server Error',
      );
      expect(mockTokenStore.clearToken).not.toHaveBeenCalled();
      expect(mockLocation.href).toBe('');
    });

    it('should merge custom headers with default headers', async () => {
      // Arrange
      const mockToken = 'test-token';
      mockTokenStore.getToken.mockReturnValue(mockToken);
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: 'test' }),
      } as Response);

      const customHeaders = { 'X-Custom-Header': 'custom-value' };

      // Act
      await HTTPClient.request('/test', { headers: customHeaders });

      // Assert
      expect(mockFetch).toHaveBeenCalledWith('/api/test', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mockToken}`,
          'X-Custom-Header': 'custom-value',
        },
      });
    });

    it('should use default base URL when no environment variable set', async () => {
      // Arrange
      mockTokenStore.getToken.mockReturnValue(null);
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: 'test' }),
      } as Response);

      // Act
      await HTTPClient.request('/test');

      // Assert
      expect(mockFetch).toHaveBeenCalledWith('/api/test', expect.any(Object));
    });
  });

  describe('HTTP method shortcuts', () => {
    beforeEach(() => {
      mockTokenStore.getToken.mockReturnValue('test-token');
      mockFetch.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: 'test' }),
      } as Response);
    });

    it('should make GET requests', async () => {
      await HTTPClient.get('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method: 'GET',
        }),
      );
    });

    it('should make POST requests with data', async () => {
      const testData = { name: 'test' };
      await HTTPClient.post('/test', testData);

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(testData),
        }),
      );
    });

    it('should make PUT requests with data', async () => {
      const testData = { name: 'updated' };
      await HTTPClient.put('/test', testData);

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(testData),
        }),
      );
    });

    it('should make DELETE requests', async () => {
      await HTTPClient.delete('/test');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method: 'DELETE',
        }),
      );
    });
  });
});
