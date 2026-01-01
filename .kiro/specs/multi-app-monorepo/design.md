# Design Document: Multi-App Monorepo Architecture

## Overview

This design transforms the existing single Umi.js React application into a multi-app monorepo that supports multiple independent applications with shared authentication infrastructure. The architecture prioritizes deployment isolation, development autonomy, and future micro-frontend extraction capabilities while maintaining a cohesive user experience through shared authentication.

The design follows a "shell + apps" pattern where Umi.js serves as the orchestration layer, managing build configuration and routing, while individual apps maintain complete independence in their internal architecture, state management, and business logic.

## Architecture

### High-Level Structure

```mermaid
graph TB
    subgraph "Shell Layer"
        Shell[Umi.js Shell]
        Config[.umirc.ts]
        Routes[Route Orchestration]
    end

    subgraph "Application Layer"
        AppA[App A]
        AppB[App B]
        AppG[App G]
    end

    subgraph "Shared Infrastructure"
        Auth[Authentication]
        HTTP[HTTP Client]
        UI[UI Components]
        Utils[Utilities]
    end

    Shell --> AppA
    Shell --> AppB
    Shell --> AppG

    AppA --> Auth
    AppA --> HTTP
    AppA --> UI
    AppA --> Utils

    AppB --> Auth
    AppB --> HTTP
    AppB --> UI
    AppB --> Utils

    AppG --> Auth
    AppG --> HTTP
    AppG --> UI
    AppG --> Utils
```

### Build and Deployment Architecture

```mermaid
graph LR
    subgraph "Source"
        SrcApps[src/apps/*]
        SrcShared[src/shared/*]
    end

    subgraph "Build Process"
        UmiConfig[.umirc.ts Multi-Entry]
        Webpack[Webpack Bundling]
    end

    subgraph "Output"
        DistA[dist/app-a/]
        DistB[dist/app-b/]
        DistG[dist/app-g/]
    end

    SrcApps --> UmiConfig
    SrcShared --> UmiConfig
    UmiConfig --> Webpack
    Webpack --> DistA
    Webpack --> DistB
    Webpack --> DistG
```

## Components and Interfaces

### Shell Configuration (.umirc.ts)

The shell configuration orchestrates multiple apps through Umi.js multi-entry configuration:

```typescript
// .umirc.ts
export default {
  // Multi-entry configuration for independent apps
  entries: {
    'app-a': './src/apps/app-a/main.tsx',
    'app-b': './src/apps/app-b/main.tsx',
    'app-g': './src/apps/app-g/main.tsx',
  },

  // Route-based app loading
  routes: [
    { path: '/app-a', component: '@/apps/app-a/main' },
    { path: '/app-b', component: '@/apps/app-b/main' },
    { path: '/app-g', component: '@/apps/app-g/main' },
  ],

  // Shared build optimizations
  chunks: ['vendors', 'umi'],

  // Output configuration for deployment isolation
  outputPath: 'dist',
  publicPath: '/',
};
```

### Application Structure

Each application follows a standardized structure that ensures independence:

```typescript
// src/apps/{app-name}/main.tsx - Mandatory entry point
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthGuard } from '@/shared/auth/auth.guard';
import { AppRoutes } from './routes';
import { AppLayout } from './layouts/AppLayout';

export default function AppMain() {
  return (
    <BrowserRouter basename="/app-name">
      <AuthGuard>
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </AuthGuard>
    </BrowserRouter>
  );
}

// src/apps/{app-name}/app.ts - App-specific Umi lifecycle
export const dva = {
  config: {
    onError(err: Error) {
      // App-specific error handling
    },
  },
};

// src/apps/{app-name}/routes.ts - App-scoped routing
export const routes = [
  { path: '/', component: './pages/Home' },
  { path: '/feature', component: './pages/Feature' },
];
```

### Shared Authentication Infrastructure

The authentication system provides stateless, token-based authentication that works across all apps:

```typescript
// src/shared/auth/token.store.ts - Stateless token management
export class TokenStore {
  private static readonly TOKEN_KEY = 'auth_token';

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static clearToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static isAuthenticated(): boolean {
    const token = this.getToken();
    return token !== null && !this.isTokenExpired(token);
  }

  private static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }
}

// src/shared/auth/auth.api.ts - Authentication API
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    roles: string[];
  };
}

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

// src/shared/auth/auth.guard.tsx - Route protection HOC
interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ComponentType;
}

export function AuthGuard({ children, fallback: Fallback }: AuthGuardProps) {
  const isAuthenticated = TokenStore.isAuthenticated();

  if (!isAuthenticated) {
    return Fallback ? <Fallback /> : <LoginRedirect />;
  }

  return <>{children}</>;
}

function LoginRedirect() {
  React.useEffect(() => {
    window.location.href = '/login';
  }, []);

  return <div>Redirecting to login...</div>;
}
```

### HTTP Client Infrastructure

Shared HTTP client with authentication integration:

```typescript
// src/shared/http/client.ts
export class HTTPClient {
  private static baseURL = process.env.REACT_APP_API_BASE_URL || '/api';

  static async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const token = TokenStore.getToken();

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);

    if (response.status === 401) {
      TokenStore.clearToken();
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  static get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  static post<T>(endpoint: string, data: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}
```

## Data Models

### Authentication Models

```typescript
// src/shared/auth/auth.types.ts
export interface User {
  id: string;
  username: string;
  email: string;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  resource: string;
  action: string;
}

export interface AuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  tokenType: 'Bearer';
}
```

### App-Specific Models

Each app defines its own data models within its domain directory:

```typescript
// src/apps/app-a/domain/models.ts
export interface AppASpecificModel {
  // App A specific data structures
}

// src/apps/app-b/domain/models.ts
export interface AppBSpecificModel {
  // App B specific data structures
}
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: Directory Structure Compliance

_For any_ app in the repository, the directory structure should conform to the specified layout with src/apps/{app-name}/ containing main.tsx, app.ts, routes.ts, and required subdirectories, and src/shared/ containing only auth/, http/, ui/, and utils/ subdirectories. **Validates: Requirements 1.4, 8.1, 8.2, 8.3**

### Property 2: Cross-App Import Prevention

_For any_ app's source code, import statements should never reference files from other apps' directories, ensuring architectural boundaries are enforced at build time. **Validates: Requirements 1.2, 7.1**

### Property 3: App Independence

_For any_ app in the repository, removing any other app should not prevent the remaining app from building and running successfully. **Validates: Requirements 1.3, 6.1, 7.4**

### Property 4: Build Output Isolation

_For any_ app build, the output should be generated in a dedicated dist/{app-name}/ directory containing index.html and assets, with no cross-dependencies between app outputs. **Validates: Requirements 3.1, 3.4**

### Property 5: Shared Code Purity

_For any_ file in the src/shared/ directory, the code should contain only infrastructure concerns (auth, HTTP, UI, utilities) without business vocabulary, app-specific logic, or domain models. **Validates: Requirements 1.5, 5.1, 5.4**

### Property 6: Authentication Infrastructure Isolation

_For any_ authentication-related code, it should be stateless, infrastructure-based, and not tied to specific app lifecycles or shared React context across apps. **Validates: Requirements 2.2, 2.5, 6.4**

### Property 7: Token-Based Authentication

_For any_ authentication flow, successful login should result in a token being stored in localStorage or cookies, and this token should be used for subsequent API requests. **Validates: Requirements 2.1**

### Property 8: Auth API Accessibility

_For any_ app, it should be able to import and use the shared authentication API functions (login, logout, token management) without coupling to other apps. **Validates: Requirements 2.4**

### Property 9: Route Organization

_For any_ app's routing configuration, routes should be defined under the app's base path (e.g., /app-a/\*) and declared in the app's own routes.ts file. **Validates: Requirements 4.1, 4.5**

### Property 10: Build Configuration Compliance

_For any_ build configuration, the .umirc.ts file should contain multi-entry configuration that maps each app to its main.tsx entry point. **Validates: Requirements 3.5**

### Property 11: Route Merging at Build Time

_For any_ build process, the final routing configuration should include all app-specific routes merged together while maintaining app isolation. **Validates: Requirements 4.2**

### Property 12: Micro-Frontend Readiness

_For any_ app, it should expose a single root component and maintain no shared runtime state with other apps, enabling future Module Federation extraction. **Validates: Requirements 6.2, 6.3**

### Property 13: Deployment Independence

_For any_ app's build artifacts, they should be deployable independently without requiring other apps' artifacts or shared deployment dependencies. **Validates: Requirements 3.2**

<function_calls> <invoke name="prework"> <parameter name="featureName">multi-app-monorepo

## Error Handling

### Authentication Errors

The authentication system handles errors gracefully across all apps:

- **Token Expiration**: Automatic redirect to login when tokens expire
- **Network Failures**: Retry logic with exponential backoff for auth requests
- **Invalid Credentials**: Clear error messages without exposing security details
- **Session Timeout**: Automatic cleanup of expired tokens from storage

### Build and Deployment Errors

- **Cross-App Import Detection**: ESLint rules prevent compilation when cross-app imports are detected
- **Missing Entry Points**: Build fails with clear error if apps lack required main.tsx files
- **Route Conflicts**: Build-time validation prevents route path conflicts between apps
- **Dependency Conflicts**: Shared dependency version mismatches are detected and reported

### Runtime Errors

- **App Isolation**: Errors in one app do not crash or affect other apps
- **Graceful Degradation**: Failed app loads show error boundaries instead of blank screens
- **Network Resilience**: HTTP client includes retry logic and timeout handling
- **State Recovery**: Apps maintain their own error recovery without shared error state

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:

- Specific authentication flows (login, logout, token refresh)
- Individual app component behavior
- Shared infrastructure component functionality
- Integration points between apps and shared services
- Edge cases in routing and error handling

**Property-Based Tests** focus on:

- Universal properties that hold across all apps and configurations
- Architectural compliance across the entire codebase
- Build and deployment isolation guarantees
- Cross-app import prevention validation
- Directory structure and file organization compliance

### Property-Based Testing Configuration

**Testing Framework**: Jest with fast-check for property-based testing **Minimum Iterations**: 100 iterations per property test **Test Organization**: Property tests are co-located with the code they validate

Each property test includes a comment tag referencing its design document property:

```typescript
// Feature: multi-app-monorepo, Property 1: Directory Structure Compliance
```

### Testing Implementation

**Architectural Tests**:

- Static analysis tests that validate directory structure compliance
- Import analysis tests that prevent cross-app dependencies
- Build output validation tests that verify deployment isolation

**Authentication Tests**:

- Token storage and retrieval property tests
- Authentication flow integration tests
- Cross-app auth sharing validation tests

**Build System Tests**:

- Multi-entry configuration validation
- Route merging verification tests
- Output directory structure compliance tests

### Continuous Integration

- **Pre-commit Hooks**: ESLint rules prevent cross-app imports from being committed
- **Build Validation**: CI pipeline validates that each app can be built independently
- **Property Test Execution**: All property tests run on every commit with 100+ iterations
- **Deployment Simulation**: CI tests simulate independent app deployments

The testing strategy ensures that architectural principles are maintained automatically and that any violations are caught early in the development process.
