# React Error Handling Utilities

This document explains how to use the React-specific error handling utilities that make `runWithErrorHandling` work seamlessly with React hooks and event handlers.

## Overview

Instead of manually wrapping every function call with `runWithErrorHandling`, these utilities provide React-specific patterns that handle errors automatically.

## Available Utilities

### 1. `useEffectWithErrorHandling`

Wraps `useEffect` with automatic error handling for both sync and async effects.

```tsx
import { useEffectWithErrorHandling } from '@/utils/errors';

function MyComponent() {
  // Instead of this:
  useEffect(() => {
    runWithErrorHandling(async () => {
      const data = await fetchData();
      setData(data);
    });
  }, []);

  // Use this:
  useEffectWithErrorHandling(async () => {
    const data = await fetchData();
    setData(data);
  }, []);
}
```

### 2. `useAsyncCallback`

Creates memoized async callbacks with automatic error handling.

```tsx
import { useAsyncCallback } from '@/utils/errors';

function MyComponent() {
  // Instead of this:
  const handleSubmit = useCallback(async (data) => {
    await runWithErrorHandling(() => submitForm(data));
  }, []);

  // Use this:
  const handleSubmit = useAsyncCallback(async (data) => {
    await submitForm(data);
  }, []);
}
```

### 3. `useSyncCallback`

Creates memoized sync callbacks with automatic error handling.

```tsx
import { useSyncCallback } from '@/utils/errors';

function MyComponent() {
  const handleClick = useSyncCallback(() => {
    validateInput();
    processData();
  }, []);
}
```

### 4. `useAsyncOperation`

Hook for managing async operations with loading state and error handling.

```tsx
import { useAsyncOperation } from '@/utils/errors';

function MyComponent() {
  const { loading, data, error, execute } = useAsyncOperation<User>();

  const loadUser = () => {
    execute(async () => {
      const user = await fetchUser(userId);
      return user;
    });
  };

  return (
    <div>
      <Button loading={loading} onClick={loadUser}>
        Load User
      </Button>
      {data && <UserProfile user={data} />}
      {error && <ErrorMessage error={error} />}
    </div>
  );
}
```

### 5. `useErrorSafeHandlers`

Wraps multiple event handlers with error handling in one go.

```tsx
import { useErrorSafeHandlers } from '@/utils/errors';

function MyComponent() {
  const handlers = useErrorSafeHandlers({
    handleClick: () => {
      // This will be wrapped with error handling
      doSomething();
    },
    handleSubmit: async (data) => {
      // Async handlers are also supported
      await submitData(data);
    },
    handleChange: (value) => {
      setValue(value);
    },
  });

  return (
    <div>
      <Button onClick={handlers.handleClick}>Click Me</Button>
      <Form onSubmit={handlers.handleSubmit}>
        <Input onChange={handlers.handleChange} />
      </Form>
    </div>
  );
}
```

### 6. `withErrorHandling` HOC

HOC (High-Level Component) that automatically wraps all event handler props with error handling.

```tsx
import { withErrorHandling } from '@/utils/errors';

// Original component
const Button = ({ onClick, onMouseEnter, children }) => (
  <button onClick={onClick} onMouseEnter={onMouseEnter}>
    {children}
  </button>
);

// Wrapped component - all event handlers are automatically error-safe
const SafeButton = withErrorHandling(Button);

function MyComponent() {
  return (
    <SafeButton
      onClick={() => {
        // This can throw errors safely
        riskyOperation();
      }}
      onMouseEnter={() => {
        // This too
        anotherRiskyOperation();
      }}
    >
      Click Me
    </SafeButton>
  );
}
```

## Migration Guide

### Before (Manual Wrapping)

```tsx
function MyComponent() {
  const [data, setData] = useState();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runWithErrorHandling(async () => {
      const result = await fetchData();
      setData(result);
    });
  }, []);

  const handleSubmit = useCallback(async (formData) => {
    setLoading(true);
    await runWithErrorHandling(async () => {
      await submitForm(formData);
    });
    setLoading(false);
  }, []);

  const handleClick = useCallback(() => {
    runWithErrorHandlingSync(() => {
      validateAndProcess();
    });
  }, []);
}
```

### After (Using Utilities)

```tsx
function MyComponent() {
  const [data, setData] = useState();
  const { loading, execute } = useAsyncOperation();

  useEffectWithErrorHandling(async () => {
    const result = await fetchData();
    setData(result);
  }, []);

  const handleSubmit = useAsyncCallback(async (formData) => {
    await execute(() => submitForm(formData));
  }, []);

  const handleClick = useSyncCallback(() => {
    validateAndProcess();
  }, []);
}
```

## Best Practices

1. **Use the right hook for the job**:

   - `useEffectWithErrorHandling` for effects
   - `useAsyncCallback` for async event handlers
   - `useSyncCallback` for sync event handlers
   - `useAsyncOperation` for complex async operations with state management

2. **Combine utilities when needed**:

   ```tsx
   const handlers = useErrorSafeHandlers({
     handleSubmit: useAsyncCallback(async (data) => {
       await submitForm(data);
     }, []),
   });
   ```

3. **Use HOC for third-party components**:

   ```tsx
   const SafeAntdButton = withErrorHandling(Button);
   ```

4. **Prefer hooks over HOCs for your own components** - they're more explicit and easier to debug.

## Error Types

All utilities work with the existing error type system:

- `UserError` - Shows user-friendly messages
- `NetworkError` - Shows network error messages
- `CriticalError` - Shows critical error messages
- Other errors - Shows generic error messages

## Performance Considerations

- All hooks use proper memoization to prevent unnecessary re-renders
- `useErrorSafeHandlers` memoizes wrapped handlers individually
- HOCs only wrap function props that start with "on" (event handlers)

## TypeScript Support

All utilities are fully typed and will preserve the original function signatures while adding error handling capabilities.
