# Developer Onboarding Guide

## Welcome to the Multi-App Monorepo!

This guide will help you get up to speed with our multi-app monorepo architecture. By the end of this guide, you'll understand how to work with multiple independent applications that share common infrastructure.

## Quick Start (5 minutes)

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd <project-name>

# Install dependencies
npm install

# Start development server
npm run dev
```

### 2. Explore the Apps

- **App A (Demo & Admin)**: http://localhost:8000/app-a
- **App B (Analytics)**: http://localhost:8000/app-b

### 3. Run Tests

```bash
# Run all tests
npm test

# Run architecture validation
npm run validate:architecture
```

## Architecture Overview (10 minutes)

### The Big Picture

```
┌─────────────────────────────────────────────────────────────┐
│                        Umi.js Shell                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │     App A       │  │     App B       │  │   App N     │ │
│  │ (Demo & Admin)  │  │  (Analytics)    │  │  (Future)   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
│                              │                              │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Shared Infrastructure                      │ │
│  │  Auth │ HTTP Client │ UI Components │ Utilities        │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Key Principles

1. **App Independence**: Each app can be developed, tested, and deployed independently
2. **Shared Infrastructure**: Common technical capabilities (auth, HTTP, UI) are shared
3. **No Business Logic Sharing**: Business rules and domain logic stay within apps
4. **Architectural Enforcement**: ESLint rules prevent violations automatically

## Directory Structure (15 minutes)

### Project Layout

```
src/
├── apps/                    # Independent applications
│   ├── app-a/              # Demo & Administration app
│   │   ├── components/     # App-specific components
│   │   ├── domain/         # Business logic & models
│   │   ├── layouts/        # App layouts
│   │   ├── pages/          # Route components
│   │   ├── services/       # API services
│   │   ├── main.tsx        # App entry point
│   │   ├── app.ts          # Umi configuration
│   │   ├── routes.tsx      # Route definitions
│   │   └── README.md       # App documentation
│   └── app-b/              # Analytics app
│       └── [same structure]
├── shared/                  # Shared infrastructure
│   ├── auth/               # Authentication system
│   ├── http/               # HTTP client
│   ├── ui/                 # Reusable UI components
│   └── utils/              # Generic utilities
└── [other root files]
```

### What Goes Where?

#### ✅ In `src/apps/{app-name}/`

- Business logic and domain models
- App-specific UI components
- API services for app features
- Route definitions and page components
- App-specific configuration

#### ✅ In `src/shared/`

- Authentication infrastructure
- HTTP client with token management
- Generic UI components (buttons, forms)
- Utility functions (date formatting, validation)

#### ❌ Never Do This

- Import from other apps: `import { X } from '@/apps/other-app/...'`
- Put business logic in shared code
- Share React context between apps
- Create global state across apps

## Your First Task (30 minutes)

Let's add a simple feature to understand the workflow:

### Task: Add a "Profile" page to App A

#### Step 1: Create the Page Component

```bash
# Create the page directory
mkdir -p src/apps/app-a/pages/Profile
```

Create `src/apps/app-a/pages/Profile/index.tsx`:

```typescript
import React from 'react';
import { Button } from '@/shared/ui'; // Use shared UI
import { HTTPClient } from '@/shared/http'; // Use shared HTTP client

interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await HTTPClient.get<UserProfile>('/user/profile');
      setProfile(data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!profile) return <div>Failed to load profile</div>;

  return (
    <div>
      <h1>User Profile</h1>
      <p>Name: {profile.name}</p>
      <p>Email: {profile.email}</p>
      <Button
        variant="primary"
        size="medium"
        onClick={() => window.history.back()}
      >
        Go Back
      </Button>
    </div>
  );
}
```

#### Step 2: Add the Route

Update `src/apps/app-a/routes.tsx`:

```typescript
// Add to the routes array
{
  name: 'Profile',
  path: '/profile',
  component: './pages/Profile',
}

// Add to the AppRoutes component
<Route path="/profile" element={<ProfilePage />} />
```

#### Step 3: Test Your Changes

```bash
# Run the app
npm run dev

# Visit http://localhost:8000/app-a/profile

# Run tests to ensure nothing broke
npm test -- src/apps/app-a

# Validate architecture compliance
npm run validate:architecture
```

#### Step 4: What You Learned

- ✅ Used shared infrastructure (`@/shared/ui`, `@/shared/http`)
- ✅ Kept business logic in the app (`UserProfile` interface)
- ✅ Followed established patterns (page structure, routing)
- ✅ Maintained app independence

## Common Development Patterns (20 minutes)

### 1. Authentication

Every app uses the shared authentication system:

```typescript
// In main.tsx - wrap your app
import { AuthGuard } from '@/shared/auth/auth.guard';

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

// In components - check auth status
import { TokenStore } from '@/shared/auth/token.store';

function SomeComponent() {
  const isAuthenticated = TokenStore.isAuthenticated();
  // Use authentication state
}
```

### 2. API Calls

Always use the shared HTTP client:

```typescript
import { HTTPClient } from '@/shared/http';

// GET request
const users = await HTTPClient.get<User[]>('/users');

// POST request
const newUser = await HTTPClient.post<User>('/users', userData);

// The client automatically:
// - Adds authentication headers
// - Handles 401 responses (redirects to login)
// - Provides consistent error handling
```

### 3. UI Components

Use shared components when possible:

```typescript
import { Button, FormField } from '@/shared/ui';

function MyForm() {
  return (
    <form>
      <FormField label="Name" required>
        <input type="text" />
      </FormField>
      <Button variant="primary" size="medium" onClick={handleSubmit}>
        Submit
      </Button>
    </form>
  );
}
```

### 4. App-Specific Services

Keep business logic in app services:

```typescript
// src/apps/app-a/services/user.service.ts
import { HTTPClient } from '@/shared/http';

export class UserService {
  static async getUsers(): Promise<User[]> {
    return HTTPClient.get<User[]>('/users');
  }

  static async createUser(userData: CreateUserRequest): Promise<User> {
    return HTTPClient.post<User>('/users', userData);
  }

  // App-specific business logic
  static async promoteToAdmin(userId: string): Promise<void> {
    return HTTPClient.post(`/users/${userId}/promote`, {});
  }
}
```

## Testing Your Code (15 minutes)

### Test Types

#### 1. Unit Tests

Test individual components and functions:

```typescript
// src/apps/app-a/__tests__/components/Profile.test.tsx
import { render, screen } from '@testing-library/react';
import ProfilePage from '../pages/Profile';

test('renders profile page', () => {
  render(<ProfilePage />);
  expect(screen.getByText('User Profile')).toBeInTheDocument();
});
```

#### 2. Property Tests

Test architectural compliance (these exist already):

```bash
# Run property tests
npm test -- --testNamePattern="property"

# These tests verify:
# - No cross-app imports
# - Proper directory structure
# - App independence
```

#### 3. Integration Tests

Test app workflows:

```typescript
// Test authentication flow
test('redirects to login when not authenticated', () => {
  // Test implementation
});
```

### Running Tests

```bash
# All tests
npm test

# Specific app tests
npm test -- src/apps/app-a

# Specific test file
npm test -- src/apps/app-a/__tests__/Profile.test.tsx

# Watch mode for development
npm test -- --watch src/apps/app-a
```

## Building and Deployment (10 minutes)

### Independent Builds

Each app can be built independently:

```bash
# Build all apps
npm run build

# Build specific app
npm run build:app-a
npm run build:app-b

# Output locations:
# dist/app-a/  - App A build artifacts
# dist/app-b/  - App B build artifacts
```

### Deployment Isolation

Each app can be deployed independently:

```bash
# Test deployment isolation
npm run test:deployment

# Validate deployment artifacts
npm run validate:deployment
```

### Build Artifacts

Each app produces:

- `index.html` - Entry point
- JavaScript bundles
- CSS files
- Static assets
- Deployment manifest

## Troubleshooting (10 minutes)

### Common Errors and Solutions

#### 1. Cross-App Import Error

```
Error: Cross-app import detected: "@/apps/app-b/components/SomeComponent"
```

**Solution:** Don't import between apps. Use shared components or duplicate code.

#### 2. Shared Code Import Error

```
Error: Shared code cannot import from app: "@/apps/app-a/domain/User"
```

**Solution:** Remove business logic from shared code. Keep shared code generic.

#### 3. Authentication Not Working

**Symptoms:** Login works in one app but not others

**Solution:**

- Verify all apps use `AuthGuard`
- Check token storage configuration
- Ensure consistent authentication setup

#### 4. Build Failures

```
Error: Architecture validation failed
```

**Solution:**

```bash
# See specific violations
npm run validate:architecture

# Fix reported issues
# Re-run validation
```

### Getting Help

1. **Architecture Questions**: Read `SHARED_CODE_GUIDELINES.md`
2. **App-Specific Issues**: Check the app's `README.md`
3. **Build Issues**: Run `npm run validate:architecture`
4. **General Questions**: Ask the team!

## Next Steps (5 minutes)

### Immediate Actions

1. ✅ Complete the "Your First Task" exercise above
2. ✅ Read the app READMEs for apps you'll work on
3. ✅ Review `SHARED_CODE_GUIDELINES.md` for detailed patterns
4. ✅ Set up your IDE with ESLint for architectural enforcement

### Ongoing Learning

1. **Explore Existing Code**: Look at how current features are implemented
2. **Understand the Build System**: Learn about Umi.js and the multi-entry setup
3. **Practice the Patterns**: Try adding features to different apps
4. **Ask Questions**: The team is here to help!

### Advanced Topics (When Ready)

- Creating a new app from scratch
- Adding new shared infrastructure
- Modifying build configuration
- Setting up CI/CD for independent deployments

## Cheat Sheet

### Essential Commands

```bash
# Development
npm run dev                    # Start all apps
npm test                      # Run all tests
npm run validate:architecture # Check compliance

# Building
npm run build:app-a          # Build App A only
npm run build:app-b          # Build App B only
npm run build               # Build all apps

# Testing
npm test -- src/apps/app-a  # Test specific app
npm test -- --watch        # Watch mode
```

### Import Patterns

```typescript
// ✅ GOOD: Shared infrastructure
import { HTTPClient } from '@/shared/http';
import { AuthGuard } from '@/shared/auth';
import { Button } from '@/shared/ui';

// ✅ GOOD: Within same app
import { UserService } from './services/UserService';
import { UserModel } from '../domain/User';

// ❌ BAD: Cross-app imports
import { X } from '@/apps/other-app/...';
```

### Directory Rules

- `src/apps/{app}/` - App-specific code only
- `src/shared/` - Generic infrastructure only
- No business logic in shared code
- No cross-app dependencies

## Welcome to the Team! 🎉

You're now ready to start contributing to our multi-app monorepo. Remember:

1. **Start small** - Make incremental changes
2. **Follow the patterns** - Look at existing code for examples
3. **Use the tools** - ESLint and tests will guide you
4. **Ask questions** - We're here to help!

Happy coding! 🚀
