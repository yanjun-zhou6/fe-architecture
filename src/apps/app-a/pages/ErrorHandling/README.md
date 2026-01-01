# Error Handling Architecture

## Overview

This error handling system demonstrates how to build a robust error management system in TypeScript React applications. The primary goal is to capture all errors at the UI level and determine the appropriate response based on error type.

## Architecture Principles

The system eliminates the effects of IO system interactions (network, database, etc.) making our application more maintainable and testable.

## Error Flow

```
User Action → Function Execution → Error Occurs → Error Handler → Categorize Error → Take Action
                                                                      ↓
                                                              ┌─ User Error → Show User Message
                                                              ├─ Network Error → Show Retry Message
                                                              ├─ Critical Error → Show Support Message
                                                              └─ Unknown Error → Show Generic Message
                                                                      ↓
                                                              Log to Console/Service
```

## Error Types

### 1. UserError

- **Purpose**: Errors caused by user input or missing data
- **Response**: Show user-friendly messages
- **Example**: Missing required fields, invalid input format

### 2. NetworkError

- **Purpose**: Errors related to network requests or API calls
- **Response**: Show retry message, possibly with retry button
- **Example**: Failed API calls, timeout errors

### 3. CriticalError

- **Purpose**: System-level errors that require immediate attention
- **Response**: Show support contact message, log for monitoring
- **Example**: Database connection failures, authentication system errors

## Error Rules

1. **Throw error** if you want to stop processing ahead of time as it makes no sense to continue (alert/invariant)
2. **Catch error** if you want to continue processing as it should be restored
3. **Other cases** except above, you don't need to do anything

## Implementation

The system consists of:

- `errorTypes.ts` - Custom error class definitions
- `errorHandler.ts` - Main error handling logic with sync/async support
- `errorReporter.ts` - Error logging and reporting utilities
- `invariant.ts` - Assertion utilities for critical conditions
- `toast.ts` - User notification system integration

## Usage Example

```typescript
import { runWithErrorHandling, UserError } from '@/shared/utils/errors';

const result = await runWithErrorHandling(async () => {
  // Your business logic here
  if (!userData) {
    throw new UserError('User data missing', 'Please refresh the page');
  }
  return processUserData(userData);
});

if (result !== undefined) {
  // Handle success case
  setData(result);
}
```

This architecture ensures consistent error handling across the application while providing appropriate user feedback and system monitoring capabilities.
