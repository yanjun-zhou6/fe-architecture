# Requirements Document

## Introduction

This document specifies the requirements for transforming the existing single Umi.js React application into a multi-app monorepo architecture that supports multiple independent applications with shared authentication infrastructure, deployment isolation, and future micro-frontend extraction capabilities.

## Glossary

- **App**: An independent React application with its own entry point, routing, and business logic
- **Shell**: The top-level Umi.js configuration that orchestrates multiple apps
- **Shared_Infrastructure**: Common code that provides technical capabilities (auth, HTTP, UI components) without business logic
- **Deployment_Isolation**: The ability to build, deploy, and rollback individual apps independently
- **Micro_Frontend_Ready**: Architecture that supports future extraction to Module Federation without redesign

## Requirements

### Requirement 1: Application Isolation

**User Story:** As a developer, I want each application to be completely independent, so that changes to one app don't affect others and teams can work autonomously.

#### Acceptance Criteria

1. WHEN an app is developed, THE System SHALL ensure it owns its entry point, router, state, and domain logic
2. WHEN building the codebase, THE System SHALL prevent cross-app imports through build-time validation
3. WHEN an app is removed, THE System SHALL ensure other apps continue to function without modification
4. THE System SHALL organize each app under src/apps/\* with mandatory main.tsx entry points
5. WHEN apps are developed, THE System SHALL ensure no shared business vocabulary or app-specific logic exists in shared code

### Requirement 2: Shared Authentication Infrastructure

**User Story:** As a user, I want to authenticate once and access all applications, so that I have a seamless experience across the platform.

#### Acceptance Criteria

1. WHEN a user authenticates, THE Auth_System SHALL provide token-based authentication (cookie or localStorage)
2. WHEN apps need authentication, THE Auth_System SHALL provide stateless token access without in-memory global state
3. WHEN protecting routes, THE Auth_System SHALL provide auth guards that apply at app layout boundaries
4. THE Auth_System SHALL provide login/logout API functionality accessible to all apps
5. WHEN authentication state changes, THE Auth_System SHALL ensure no React context is shared across apps

### Requirement 3: Independent Build and Deployment

**User Story:** As a DevOps engineer, I want to build and deploy individual applications independently, so that I can release features faster and reduce deployment risks.

#### Acceptance Criteria

1. WHEN building an app, THE Build_System SHALL produce a dedicated output directory for that app only
2. WHEN deploying, THE Deployment_System SHALL support deploying individual apps without affecting others
3. WHEN rolling back, THE Deployment_System SHALL support app-specific rollbacks without redeploying other apps
4. THE Build_System SHALL generate dist/{app-name}/ structure with index.html and assets
5. WHEN configuring builds, THE Build_System SHALL support multi-entry configuration in .umirc.ts

### Requirement 4: Routing Architecture

**User Story:** As a developer, I want each app to manage its own routes, so that routing logic remains encapsulated and apps can evolve independently.

#### Acceptance Criteria

1. WHEN defining routes, THE Routing_System SHALL ensure each app defines routes under its own base path
2. WHEN building, THE Routing_System SHALL merge app-specific routes at build time
3. THE Routing_System SHALL prevent global auto-routing across all apps
4. WHEN accessing apps, THE Routing_System SHALL route requests like /app-a/\* to the appropriate application
5. WHEN apps define routing, THE Routing_System SHALL ensure routes are declared per app in routes.ts files

### Requirement 5: Shared Code Governance

**User Story:** As a system architect, I want strict rules about what can be shared, so that we maintain proper separation of concerns and avoid coupling.

#### Acceptance Criteria

1. WHEN code is placed in shared/, THE System SHALL ensure it contains no business vocabulary or app-specific logic
2. THE System SHALL allow sharing of auth infrastructure, HTTP clients, UI components, and generic utilities only
3. WHEN shared code changes, THE System SHALL ensure changes intentionally affect all apps
4. THE System SHALL prevent sharing of business domain logic, app-specific services, or global state stores
5. WHEN validating shared code, THE System SHALL ensure no React state is tied to app lifecycle

### Requirement 6: Future Micro-Frontend Readiness

**User Story:** As a system architect, I want the architecture to support future micro-frontend extraction, so that we can evolve to Module Federation without major restructuring.

#### Acceptance Criteria

1. WHEN designing apps, THE System SHALL ensure each app is independently runnable
2. WHEN preparing for micro-frontends, THE System SHALL ensure each app can expose a single root component
3. THE System SHALL ensure no shared runtime state exists between apps
4. WHEN planning extraction, THE System SHALL ensure auth remains infrastructure-based and portable
5. THE System SHALL ensure the current architecture doesn't prevent future shell app and Module Federation implementation

### Requirement 7: Development Experience and Quality Gates

**User Story:** As a developer, I want clear boundaries and automated enforcement, so that I can't accidentally violate the architecture principles.

#### Acceptance Criteria

1. WHEN developing, THE System SHALL provide ESLint rules that prevent cross-app imports
2. THE System SHALL provide clear documentation of ownership per app
3. WHEN building, THE System SHALL validate that folder boundaries are respected
4. THE System SHALL ensure any app can be removed without breaking others during development
5. WHEN onboarding, THE System SHALL provide clear guidelines for what belongs in shared vs app-specific code

### Requirement 8: Repository Structure Compliance

**User Story:** As a developer, I want a standardized folder structure, so that I can easily navigate and understand the codebase organization.

#### Acceptance Criteria

1. THE System SHALL organize code with src/apps/ containing independent applications
2. THE System SHALL organize shared code under src/shared/ with auth/, http/, ui/, and utils/ subdirectories
3. WHEN creating apps, THE System SHALL ensure each app contains main.tsx, app.ts, routes.ts, layouts/, pages/, domain/, and services/
4. THE System SHALL maintain shell-level app.ts with no business logic
5. THE System SHALL configure multi-entry builds in .umirc.ts at the root level
