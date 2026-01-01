import { AuthResponse, LoginCredentials } from './auth.types';
import { TokenStore } from './token.store';

// Authentication API for login/logout functionality
export class AuthAPI {
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error('Authentication failed');
    }

    return response.json();
  }

  static async logout(): Promise<void> {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${TokenStore.getToken()}` },
    });

    TokenStore.clearToken();
  }
}
