# Architecture Enforcement

This document describes the automated enforcement mechanisms for the multi-app monorepo architecture.

## ESLint Rules

### Cross-App Import Prevention

The ESLint configuration includes rules to prevent cross-app imports:

```javascript
// ❌ Not allowed - cross-app imports
import { SomeComponent } from '@/apps/app-b/components/SomeComponent';
import { SomeService } from '../../../apps/app-b/services/SomeService';

// ✅ Allowed - shared infrastructure imports
import { AuthGuard } from '@/shared/auth/auth.guard';
import { HTTPClient } from '@/shared/http/client';

// ✅ Allowed - relative imports within same app
import { LocalComponent } from './components/LocalComponent';
import { AppService } from '../services/AppService';
```

### Shared Code Purity

Shared code is restricted from importing app-specific modules:

```javascript
// ❌ Not allowed in shared code
import { UserPage } from '@/apps/app-a/pages/UserPage';
import { OrderService } from '@/apps/app-a/services/OrderService';

// ✅ Allowed in shared code
import React from 'react';
import { Button } from 'antd';
```

### Root File Restrictions

Root-level files cannot import from specific apps:

```javascript
// ❌ Not allowed in root files
import { AppAConfig } from '@/apps/app-a/config';

// ✅ Allowed in root files
import { SharedConfig } from '@/shared/utils/config';
```

## Build-Time Validation

### Architecture Validation Script

Run the architecture validation script:

```bash
npm run validate:architecture
```

This script validates:

1. **Directory Structure Compliance**

   - Required directories exist (`src/shared/auth`, `src/shared/http`, etc.)
   - App directories have required files (`main.tsx`, `app.ts`, `routes.tsx`)
   - App directories have required subdirectories (`pages`, `components`, etc.)

2. **Cross-App Import Prevention**

   - No app imports from other apps
   - Apps only import from shared infrastructure and their own code

3. **Shared Code Purity**

   - Shared code doesn't import from apps
   - Shared code doesn't contain business vocabulary

4. **Build Configuration**

   - `.umirc.ts` contains proper route configuration
   - Output path configuration for deployment isolation

5. **ESLint Validation**
   - All architectural ESLint rules pass

### Pre-Commit Hooks

Architecture validation runs automatically on commit via Husky and lint-staged:

```json
{
  "src/**/*.{ts,tsx}": ["node scripts/validate-architecture.js"]
}
```

### Build Integration

Architecture validation is integrated into the build process:

```json
{
  "scripts": {
    "build": "npm run validate:architecture && max build"
  }
}
```

## ESLint Configuration Details

### File-Specific Rules

#### App Files (`src/apps/**/*`)

- Cannot import from other apps using relative paths
- Cannot import from other apps using `@/apps/` alias

#### Shared Files (`src/shared/**/*`)

- Cannot import from any app directory
- Cannot import app-specific directories (`pages`, `services`, `domain`, `layouts`)

#### Root Files (`src/*.ts`, `src/*.tsx`)

- Cannot import from specific apps (`app-a`, `app-b`, etc.)
- Should use shared infrastructure instead

### Custom Validation Rules

The architecture validation script provides additional checks beyond ESLint:

1. **Business Vocabulary Detection**: Prevents business terms in shared code
2. **Directory Structure Validation**: Ensures required files and directories exist
3. **Build Configuration Validation**: Checks `.umirc.ts` for proper setup

## Troubleshooting

### Common Violations

1. **Cross-App Import Error**

   ```
   Cross-app imports are not allowed. Apps should be independent.
   ```

   **Solution**: Move shared functionality to `src/shared/` or use relative imports within the same app.

2. **Shared Code Import Error**

   ```
   Shared code cannot import from apps. Keep shared code pure.
   ```

   **Solution**: Remove app-specific imports from shared code. Shared code should only contain infrastructure concerns.

3. **Business Vocabulary in Shared Code**
   ```
   Business vocabulary "order" found in shared code
   ```
   **Solution**: Remove business-specific terms from shared code. Use generic terms instead.

### Disabling Rules (Not Recommended)

If you must disable a rule temporarily:

```javascript
// eslint-disable-next-line no-restricted-imports
import { TemporaryImport } from '@/apps/other-app/temp';
```

**Note**: Disabling architectural rules should be avoided as it breaks the monorepo principles.

## Maintenance

### Adding New Apps

When adding a new app, update the ESLint configuration if needed. The current configuration uses patterns that should work for most new apps automatically.

### Updating Rules

To modify architectural rules:

1. Update `.eslintrc.js` for ESLint rules
2. Update `scripts/validate-architecture.js` for build-time validation
3. Test changes with `npm run validate:architecture`
4. Update this documentation

### Monitoring Compliance

Regular checks to ensure architectural compliance:

```bash
# Run full validation
npm run validate:architecture

# Run ESLint only
npm run lint

# Check specific directory
npx eslint src/apps/app-a/ --ext .ts,.tsx
```
