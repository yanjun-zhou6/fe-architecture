# App A - Demo & Administration Application

## Overview

App A is a demonstration and administration application that showcases various React patterns, authentication flows, and CRUD operations. It serves as a reference implementation for common web application features and development patterns.

## Team Ownership

- **Primary Team**: Frontend Development Team
- **Tech Lead**: [To be assigned]
- **Product Owner**: [To be assigned]
- **Maintainers**: [To be assigned]

## Features

### Core Functionality

- **Home Dashboard**: Landing page with application overview and navigation
- **Access Control Demo**: Demonstrates role-based access control and permission management
- **CRUD Operations**: Complete Create, Read, Update, Delete operations with data tables
- **Error Handling**: Comprehensive error handling patterns and user feedback mechanisms

### Technical Features

- Authentication integration via shared auth infrastructure
- Responsive design with Ant Design components
- Form validation and data management
- Error boundaries and graceful error handling
- Route-based navigation with protected routes

## Architecture

### Directory Structure

```
src/apps/app-a/
├── __tests__/           # App-specific tests
├── components/          # Reusable UI components
│   └── Guide/          # User guide component
├── domain/             # Business logic and models (currently empty)
├── layouts/            # Layout components
│   └── AppLayout.tsx   # Main app layout wrapper
├── pages/              # Route-based page components
│   ├── Access/         # Access control demonstration
│   ├── ErrorHandling/  # Error handling examples
│   ├── Home/           # Landing page
│   └── Table/          # CRUD operations demo
├── services/           # API services and data access
│   └── demo/           # Demo API services
├── access.ts           # Access control configuration
├── app.ts              # Umi.js app configuration
├── main.tsx            # App entry point
├── routes.tsx          # Route definitions
└── README.md           # This file
```

### Key Components

#### Entry Point (`main.tsx`)

- Configures React Router with `/app-a` base path
- Integrates shared authentication guard
- Wraps app in layout component

#### Routes (`routes.tsx`)

- Defines all app-specific routes
- Implements React Router configuration
- Handles route redirects and navigation

#### Layout (`layouts/AppLayout.tsx`)

- Provides consistent UI structure
- Integrates with Ant Design layout components
- Handles navigation and user interface elements

## Development Setup

### Prerequisites

- Node.js 16+ and npm
- Access to shared authentication infrastructure
- Development environment configured for Umi.js

### Local Development

1. **Install dependencies** (from project root):

   ```bash
   npm install
   ```

2. **Start development server**:

   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:8000/app-a`

3. **Run app-specific tests**:

   ```bash
   npm test -- src/apps/app-a
   ```

4. **Build app independently**:
   ```bash
   npm run build:app-a
   ```

### Development Guidelines

#### Adding New Features

1. Create feature-specific components in `components/`
2. Add business logic to `domain/` directory
3. Create API services in `services/`
4. Add routes to `routes.tsx`
5. Update tests in `__tests__/`

#### Code Organization

- **Components**: Reusable UI elements specific to App A
- **Pages**: Route-level components that compose the user interface
- **Services**: API integration and data access logic
- **Domain**: Business logic and data models (keep app-specific)

#### Shared Dependencies

- **Authentication**: Use `@/shared/auth` for all auth-related functionality
- **HTTP Client**: Use `@/shared/http` for API requests
- **UI Components**: Use `@/shared/ui` for cross-app UI elements
- **Utilities**: Use `@/shared/utils` for common helper functions

## API Integration

### Authentication

App A uses the shared authentication infrastructure:

```typescript
import { AuthGuard } from '@/shared/auth/auth.guard';
import { AuthAPI } from '@/shared/auth/auth.api';
import { TokenStore } from '@/shared/auth/token.store';
```

### HTTP Requests

All API calls should use the shared HTTP client:

```typescript
import { HTTPClient } from '@/shared/http/client';

// Example usage
const userData = await HTTPClient.get<User[]>('/users');
const newUser = await HTTPClient.post<User>('/users', userData);
```

## Testing

### Test Structure

- **Property Tests**: Validate architectural compliance and app structure
- **Unit Tests**: Test individual components and functions
- **Integration Tests**: Test feature workflows and API integration

### Running Tests

```bash
# Run all app tests
npm test -- src/apps/app-a

# Run specific test file
npm test -- src/apps/app-a/__tests__/app-structure.property.test.ts

# Run tests in watch mode
npm test -- --watch src/apps/app-a
```

## Deployment

### Independent Deployment

App A can be built and deployed independently:

```bash
# Build only App A
npm run build:app-a

# Output will be in dist/app-a/
```

### Deployment Artifacts

- **Location**: `dist/app-a/`
- **Entry Point**: `index.html`
- **Assets**: All required CSS, JS, and static files
- **Base Path**: Configured for `/app-a` routing

## Troubleshooting

### Common Issues

1. **Authentication Errors**

   - Verify shared auth infrastructure is properly configured
   - Check token storage and expiration handling
   - Ensure API endpoints are accessible

2. **Routing Issues**

   - Verify base path configuration in `main.tsx`
   - Check route definitions in `routes.tsx`
   - Ensure no conflicts with other app routes

3. **Build Failures**
   - Run architecture validation: `npm run validate:architecture`
   - Check for cross-app imports (not allowed)
   - Verify all dependencies are properly installed

### Getting Help

- Check the shared code guidelines in the project root
- Review the multi-app architecture documentation
- Contact the Frontend Development Team for app-specific issues
- Refer to Umi.js documentation for framework-related questions

## Contributing

### Code Standards

- Follow TypeScript strict mode requirements
- Use Ant Design components for UI consistency
- Implement proper error handling and user feedback
- Write tests for new functionality
- Follow the established directory structure

### Pull Request Process

1. Ensure all tests pass: `npm test -- src/apps/app-a`
2. Run linting: `npm run lint`
3. Validate architecture: `npm run validate:architecture`
4. Test independent build: `npm run build:app-a`
5. Update documentation if needed

### Architecture Compliance

- **No cross-app imports**: Never import from other apps
- **Use shared infrastructure**: Leverage shared auth, HTTP, UI, and utils
- **Keep business logic app-specific**: Domain models and services stay in app
- **Maintain independence**: App should work if other apps are removed
