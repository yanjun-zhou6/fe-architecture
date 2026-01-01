# Shared Code Guidelines

## Overview

This document provides comprehensive guidelines for managing shared code in the multi-app monorepo architecture. It defines what belongs in shared vs app-specific code, provides examples of allowed and forbidden patterns, and serves as an onboarding guide for new developers.

## Table of Contents

1. [Core Principles](#core-principles)
2. [Shared Code Structure](#shared-code-structure)
3. [What Belongs in Shared Code](#what-belongs-in-shared-code)
4. [What Should NOT Be Shared](#what-should-not-be-shared)
5. [Code Examples](#code-examples)
6. [Architectural Enforcement](#architectural-enforcement)
7. [Development Workflow](#development-workflow)
8. [Onboarding Guide](#onboarding-guide)
9. [Troubleshooting](#troubleshooting)

## Core Principles

### 1. Infrastructure vs Business Logic

- **Shared**: Technical infrastructure that provides capabilities
- **App-Specific**: Business logic, domain models, and app-specific workflows

### 2. Stateless Shared Code

- Shared code should be stateless and not tied to app lifecycles
- No shared React context or global state between apps
- Use dependency injection patterns for configuration

### 3. Intentional Impact

- Changes to shared code intentionally affect ALL apps
- Consider backward compatibility when modifying shared interfaces
- Use semantic versioning principles for breaking changes

### 4. Independence Preservation

- Apps should remain independently deployable
- Shared code should not create coupling between apps
- Each app should be removable without affecting others

## Shared Code Structure

```
src/shared/
├── auth/           # Authentication infrastructure
├── http/           # HTTP client and API utilities
├── ui/             # Reusable UI components
├── utils/          # Generic utility functions
└── index.ts        # Main exports
```

### Directory Purposes

#### `src/shared/auth/`

Authentication infrastructure that works across all apps:

- Token management (stateless)
- Authentication API integration
- Route protection components
- Authentication types and interfaces

#### `src/shared/http/`

HTTP client infrastructure for API communication:

- Configured HTTP client with authentication
- Request/response interceptors
- Error handling and retry logic
- API utility functions

#### `src/shared/ui/`

Reusable UI components that maintain design consistency:

- Generic form components
- Layout utilities
- Design system components
- Cross-app UI patterns

#### `src/shared/utils/`

Generic utility functions without business context:

- Date/time utilities
- String manipulation
- Data transformation helpers
- Validation utilities

## What Belongs in Shared Code

### ✅ Allowed in Shared Code

#### 1. Authentication Infrastructure

```typescript
// ✅ GOOD: Stateless token management
export class TokenStore {
  static getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  static setToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }
}

// ✅ GOOD: Generic auth guard
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const isAuthenticated = TokenStore.isAuthenticated();
  return isAuthenticated ? <>{children}</> : <LoginRedirect />;
}
```

#### 2. HTTP Client Infrastructure

```typescript
// ✅ GOOD: Generic HTTP client with auth integration
export class HTTPClient {
  static async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const token = TokenStore.getToken();
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`/api${endpoint}`, config);

    if (response.status === 401) {
      TokenStore.clearToken();
      window.location.href = '/login';
    }

    return response.json();
  }
}
```

#### 3. Generic UI Components

```typescript
// ✅ GOOD: Generic form components
export interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FormField({
  label,
  error,
  required,
  children,
}: FormFieldProps) {
  return (
    <div className="form-field">
      <label>
        {label} {required && <span className="required">*</span>}
      </label>
      {children}
      {error && <span className="error">{error}</span>}
    </div>
  );
}
```

#### 4. Generic Utilities

```typescript
// ✅ GOOD: Generic date utilities
export function formatDate(date: Date, format: string): string {
  // Generic date formatting logic
}

// ✅ GOOD: Generic validation utilities
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
```

#### 5. Type Definitions for Infrastructure

```typescript
// ✅ GOOD: Generic types for shared infrastructure
export interface APIResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface AuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}
```

## What Should NOT Be Shared

### ❌ Forbidden in Shared Code

#### 1. Business Domain Logic

```typescript
// ❌ BAD: Business-specific logic
export class OrderProcessor {
  processOrder(order: Order): ProcessedOrder {
    // This belongs in the app that handles orders
  }
}

// ❌ BAD: App-specific business rules
export function calculateShippingCost(order: Order): number {
  // Business logic should stay in the relevant app
}
```

#### 2. App-Specific Data Models

```typescript
// ❌ BAD: App-specific domain models
export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
}

// ❌ BAD: App-specific enums
export enum OrderStatus {
  PENDING = 'pending',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
}
```

#### 3. Shared React State/Context

```typescript
// ❌ BAD: Shared React context across apps
export const GlobalAppContext = React.createContext({
  user: null,
  orders: [],
  products: [],
});

// ❌ BAD: Global state management
export const globalStore = createStore({
  // This creates coupling between apps
});
```

#### 4. App-Specific Services

```typescript
// ❌ BAD: Business-specific API services
export class ProductService {
  async getProducts(): Promise<Product[]> {
    // This should be in the app that manages products
  }
}

// ❌ BAD: App-specific workflows
export class CheckoutWorkflow {
  async processCheckout(cart: Cart): Promise<Order> {
    // Business workflows belong in specific apps
  }
}
```

#### 5. Configuration with Business Context

```typescript
// ❌ BAD: Business-specific configuration
export const APP_CONFIG = {
  maxOrderItems: 10,
  shippingRates: {
    standard: 5.99,
    express: 12.99,
  },
  // Business rules don't belong in shared code
};
```

## Code Examples

### Correct Patterns

#### Authentication Integration

```typescript
// In shared/auth/auth.guard.tsx
export function AuthGuard({ children, fallback }: AuthGuardProps) {
  const isAuthenticated = TokenStore.isAuthenticated();

  if (!isAuthenticated) {
    return fallback ? <fallback /> : <LoginRedirect />;
  }

  return <>{children}</>;
}

// In app-a/main.tsx
export default function AppMain() {
  return (
    <BrowserRouter basename="/app-a">
      <AuthGuard>
        <AppLayout>
          <AppRoutes />
        </AppLayout>
      </AuthGuard>
    </BrowserRouter>
  );
}
```

#### HTTP Client Usage

```typescript
// In shared/http/client.ts
export class HTTPClient {
  static async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }
}

// In app-a/services/user.service.ts
import { HTTPClient } from '@/shared/http';

export class UserService {
  static async getUsers(): Promise<User[]> {
    return HTTPClient.get<User[]>('/users');
  }
}
```

#### Generic UI Components

```typescript
// In shared/ui/Button.tsx
interface ButtonProps {
  variant: 'primary' | 'secondary';
  size: 'small' | 'medium' | 'large';
  onClick: () => void;
  children: React.ReactNode;
}

export function Button({ variant, size, onClick, children }: ButtonProps) {
  return (
    <button className={`btn btn-${variant} btn-${size}`} onClick={onClick}>
      {children}
    </button>
  );
}

// In app-a/pages/Home.tsx
import { Button } from '@/shared/ui';

export function HomePage() {
  return (
    <div>
      <Button variant="primary" size="medium" onClick={handleClick}>
        Click Me
      </Button>
    </div>
  );
}
```

### Incorrect Patterns

#### Cross-App Imports (Forbidden)

```typescript
// ❌ BAD: App importing from another app
// In app-a/components/SomeComponent.tsx
import { ProductList } from '@/apps/app-b/components/ProductList'; // FORBIDDEN

// ✅ GOOD: Use shared components or duplicate if needed
import { GenericList } from '@/shared/ui/GenericList';
```

#### Business Logic in Shared Code (Forbidden)

```typescript
// ❌ BAD: Business logic in shared code
// In shared/business/order.service.ts
export class OrderService {
  calculateTotal(items: OrderItem[]): number {
    // Business logic doesn't belong in shared code
  }
}

// ✅ GOOD: Keep business logic in apps
// In app-a/services/order.service.ts
export class OrderService {
  calculateTotal(items: OrderItem[]): number {
    // Business logic stays in the app
  }
}
```

## Architectural Enforcement

### ESLint Rules

The project includes custom ESLint rules that automatically prevent architectural violations:

#### 1. Cross-App Import Prevention

```javascript
// Prevents imports like:
import { SomeComponent } from '@/apps/app-b/components/SomeComponent';
```

#### 2. Shared Code Purity

```javascript
// Prevents shared code from importing app-specific code:
// In shared/auth/auth.service.ts
import { UserModel } from '@/apps/app-a/domain/User'; // FORBIDDEN
```

#### 3. Build-Time Validation

```bash
# Run architectural validation
npm run validate:architecture

# This checks:
# - No cross-app imports
# - Proper directory structure
# - Shared code compliance
```

### Continuous Integration

The CI pipeline enforces these rules:

- **Pre-commit hooks**: Prevent committing violations
- **Build validation**: Fails build on architectural violations
- **Property tests**: Validate architectural compliance

## Development Workflow

### Adding New Shared Code

1. **Identify the Need**

   - Is this truly infrastructure that ALL apps need?
   - Does it contain any business logic or app-specific knowledge?
   - Will changes to this code intentionally affect all apps?

2. **Choose the Right Directory**

   - `auth/`: Authentication and authorization infrastructure
   - `http/`: API communication and HTTP utilities
   - `ui/`: Generic, reusable UI components
   - `utils/`: Generic utility functions

3. **Design for Reusability**

   - Make interfaces generic and configurable
   - Avoid hardcoded business rules or app-specific logic
   - Use dependency injection for configuration

4. **Write Tests**

   - Test the shared code in isolation
   - Ensure it works across different app contexts
   - Write property tests for architectural compliance

5. **Update Documentation**
   - Document the new shared functionality
   - Update this guidelines document if needed
   - Provide usage examples

### Modifying Existing Shared Code

1. **Consider Backward Compatibility**

   - Will this change break existing apps?
   - Can you add new functionality without changing existing interfaces?
   - Do you need to deprecate old functionality gradually?

2. **Test Across All Apps**

   - Run tests for all apps that use the shared code
   - Verify that changes work as expected in all contexts
   - Check for unintended side effects

3. **Coordinate with Teams**
   - Notify all app teams about changes to shared code
   - Provide migration guides for breaking changes
   - Consider feature flags for gradual rollouts

### Moving Code Between Shared and App-Specific

#### From App to Shared

1. **Generalize the Code**

   - Remove app-specific business logic
   - Make interfaces generic and configurable
   - Ensure no app-specific dependencies

2. **Test in Multiple Contexts**
   - Verify the code works in different apps
   - Test edge cases and different configurations
   - Ensure no unintended coupling

#### From Shared to App

1. **Identify the Business Logic**

   - What parts are app-specific?
   - Which apps actually need this functionality?
   - Can it be simplified for the specific use case?

2. **Duplicate and Specialize**
   - Copy the code to the relevant app
   - Remove unnecessary generalization
   - Optimize for the specific use case

## Onboarding Guide

### For New Developers

#### Understanding the Architecture

1. **Read the Architecture Documentation**

   - Review the design document in `.kiro/specs/multi-app-monorepo/`
   - Understand the shell + apps pattern
   - Learn about deployment isolation principles

2. **Explore the Codebase**

   - Start with `src/shared/` to understand available infrastructure
   - Look at `src/apps/app-a/` and `src/apps/app-b/` for examples
   - Review the ESLint rules in `eslint-rules/`

3. **Run the Applications**

   ```bash
   # Install dependencies
   npm install

   # Start development server
   npm run dev

   # Access apps at:
   # http://localhost:8000/app-a
   # http://localhost:8000/app-b
   ```

#### Development Setup

1. **IDE Configuration**

   - Install ESLint extension for architectural enforcement
   - Configure TypeScript for proper import resolution
   - Set up debugging for multi-app development

2. **Understanding the Build System**

   ```bash
   # Build all apps
   npm run build

   # Build individual apps
   npm run build:app-a
   npm run build:app-b

   # Validate architecture
   npm run validate:architecture
   ```

3. **Testing Setup**

   ```bash
   # Run all tests
   npm test

   # Run app-specific tests
   npm test -- src/apps/app-a

   # Run shared code tests
   npm test -- src/shared
   ```

#### Common Tasks

1. **Adding a New Feature to an Existing App**

   - Create components in `src/apps/{app-name}/components/`
   - Add business logic to `src/apps/{app-name}/domain/`
   - Create services in `src/apps/{app-name}/services/`
   - Use shared infrastructure from `@/shared/`

2. **Creating a New App**

   - Create directory structure under `src/apps/{new-app}/`
   - Add entry point: `main.tsx`, `app.ts`, `routes.tsx`
   - Update `.umirc.ts` with new app configuration
   - Create app-specific README

3. **Adding Shared Functionality**
   - Identify the appropriate shared directory
   - Ensure the code is generic and infrastructure-focused
   - Write tests and documentation
   - Update this guidelines document

#### Best Practices

1. **Import Patterns**

   ```typescript
   // ✅ GOOD: Use shared infrastructure
   import { HTTPClient } from '@/shared/http';
   import { AuthGuard } from '@/shared/auth';

   // ✅ GOOD: Import within same app
   import { UserService } from './services/UserService';

   // ❌ BAD: Cross-app imports
   import { SomeComponent } from '@/apps/other-app/components/SomeComponent';
   ```

2. **Code Organization**

   - Keep business logic in app-specific directories
   - Use shared code for technical infrastructure only
   - Maintain clear separation between apps
   - Follow established directory structures

3. **Testing Strategy**
   - Write unit tests for app-specific functionality
   - Write integration tests for shared infrastructure
   - Use property tests for architectural compliance
   - Test apps independently

## Troubleshooting

### Common Issues

#### 1. Cross-App Import Errors

```
Error: Cross-app import detected: "@/apps/app-b/components/SomeComponent"
```

**Solution:**

- Move shared functionality to `src/shared/`
- Create app-specific implementations
- Use shared UI components instead

#### 2. Shared Code Import Errors

```
Error: Shared code cannot import from app: "@/apps/app-a/domain/User"
```

**Solution:**

- Remove app-specific imports from shared code
- Make shared code generic and configurable
- Move business logic to app-specific code

#### 3. Build Failures Due to Architecture Violations

```
Error: Architecture validation failed
```

**Solution:**

```bash
# Run validation to see specific issues
npm run validate:architecture

# Fix the reported violations
# Re-run validation
npm run validate:architecture
```

#### 4. Authentication Not Working Across Apps

**Symptoms:** Login works in one app but not others

**Solution:**

- Verify all apps use `AuthGuard` from `@/shared/auth`
- Check token storage configuration
- Ensure consistent base path configuration

#### 5. Shared Component Not Updating

**Symptoms:** Changes to shared components don't appear in apps

**Solution:**

- Clear build cache: `rm -rf dist/ .umi/`
- Restart development server: `npm run dev`
- Verify import paths are correct

### Getting Help

1. **Architecture Questions**

   - Review this guidelines document
   - Check the design document in `.kiro/specs/multi-app-monorepo/`
   - Ask the architecture team

2. **App-Specific Issues**

   - Check the app's README file
   - Contact the app's owning team
   - Review app-specific documentation

3. **Shared Code Issues**

   - Review shared code documentation
   - Check existing tests and examples
   - Contact the platform team

4. **Build and Deployment Issues**
   - Run `npm run validate:architecture`
   - Check CI/CD pipeline logs
   - Review deployment documentation

### Debugging Tips

1. **Use Architecture Validation**

   ```bash
   # Check for violations
   npm run validate:architecture

   # Run specific ESLint rules
   npx eslint src/ --ext .ts,.tsx
   ```

2. **Test App Independence**

   ```bash
   # Try building each app independently
   npm run build:app-a
   npm run build:app-b

   # Test deployment isolation
   npm run test:deployment
   ```

3. **Verify Shared Code Usage**

   ```bash
   # Search for shared code usage
   grep -r "@/shared" src/apps/

   # Check for cross-app imports
   grep -r "@/apps/" src/apps/
   ```

## Conclusion

Following these guidelines ensures that the multi-app monorepo architecture remains maintainable, scalable, and allows for independent app development and deployment. The key is maintaining clear boundaries between shared infrastructure and app-specific business logic while leveraging automated enforcement to prevent architectural violations.

Remember: **When in doubt, keep it app-specific.** It's easier to move code from app-specific to shared later than to untangle inappropriate sharing.
