# Skill: Frontend Development Guidelines

## Skill Metadata
- **Domain**: Frontend Development
- **Priority**: High
- **Type**: Domain Skill
- **Enforcement**: Suggest
- **Related Skills**: testing-guidelines

## Quick Reference

### Tech Stack
- **React**: 19 with TypeScript
- **State Management**: TanStack Query v5, Jotai, Zustand
- **Routing**: TanStack Router (file-based)
- **UI Framework**: MUI v7
- **Styling**: Tailwind CSS
- **Build Tool**: Vite

### Key Principles
1. **Functional components** with hooks only
2. **TypeScript strict mode** - no `any` types
3. **Server state** via TanStack Query
4. **Client state** via Jotai or Zustand
5. **Suspense** for loading states
6. **Error boundaries** for error handling

## Core Patterns

### 1. Component Structure

```typescript
import { FC, useState, useEffect, useMemo, useCallback } from 'react';
import { Box, Typography } from '@mui/material';

interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

export const UserProfile: FC<UserProfileProps> = ({ userId, onUpdate }) => {
  // 1. Hooks at the top
  const [isEditing, setIsEditing] = useState(false);
  const { data: user, isLoading } = useUserQuery(userId);

  // 2. Derived state
  const displayName = useMemo(
    () => `${user?.firstName} ${user?.lastName}`,
    [user]
  );

  // 3. Callbacks
  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleSave = useCallback(async (userData: UpdateUserData) => {
    await updateUser(userData);
    onUpdate?.(userData);
    setIsEditing(false);
  }, [onUpdate]);

  // 4. Effects
  useEffect(() => {
    // Side effects here
  }, [dependencies]);

  // 5. Loading/error states
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <EmptyState message="User not found" />;
  }

  // 6. Render
  return (
    <Box>
      <Typography variant="h4">{displayName}</Typography>
      {/* Component JSX */}
    </Box>
  );
};
```

**Component Organization**:
1. Hooks declarations
2. Derived state (useMemo)
3. Callbacks (useCallback)
4. Effects (useEffect)
5. Loading/error handling
6. Return statement

### 2. TanStack Query Pattern

#### Query Hook

```typescript
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { userApi } from '../api/user.api';

export function useUserQuery(userId: string) {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getUser(userId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// With Suspense
export function useSuspenseUserQuery(userId: string) {
  return useSuspenseQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getUser(userId),
  });
}
```

#### Mutation Hook

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/user.api';
import { useToast } from '../hooks/useToast';

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (data: UpdateUserData) => userApi.updateUser(data),

    onSuccess: (user) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['user', user.id] });

      // Or optimistically update
      queryClient.setQueryData(['user', user.id], user);

      showToast({ type: 'success', message: 'User updated successfully' });
    },

    onError: (error) => {
      showToast({ type: 'error', message: 'Failed to update user' });
      console.error('Update user error:', error);
    },
  });
}
```

**Query Best Practices**:
- Use `useSuspenseQuery` with Suspense boundaries
- Define queryKeys in a central location
- Set appropriate staleTime based on data volatility
- Invalidate or update cache after mutations
- Use optimistic updates for better UX

### 3. TanStack Router Pattern

#### File-Based Routing

```
routes/
├── __root.tsx              # Root layout
├── index.tsx               # Home page (/)
├── users/
│   ├── index.tsx           # Users list (/users)
│   └── $userId.tsx         # User detail (/users/:userId)
└── settings/
    └── profile.tsx         # Profile settings (/settings/profile)
```

#### Route File Structure

```typescript
import { createFileRoute } from '@tanstack/react-router';
import { userQueryOptions } from '../queries/user.queries';

export const Route = createFileRoute('/users/$userId')({
  // Loader: Fetch data before rendering
  loader: async ({ context, params }) => {
    await context.queryClient.ensureQueryData(
      userQueryOptions(params.userId)
    );
  },

  // Component: Rendered when route matches
  component: UserDetailPage,
});

function UserDetailPage() {
  const { userId } = Route.useParams();
  const { data: user } = useSuspenseUserQuery(userId);
  const navigate = Route.useNavigate();

  return (
    <div>
      <h1>{user.name}</h1>
      <button onClick={() => navigate({ to: '/users' })}>
        Back to Users
      </button>
    </div>
  );
}
```

**Router Best Practices**:
- Prefetch data in loaders
- Use `useSuspenseQuery` in components (data already loaded)
- Use type-safe navigation with `navigate({ to: '/path' })`
- Validate params and search params with Zod

### 4. Suspense Pattern

```typescript
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

export function UserPage() {
  return (
    <ErrorBoundary
      fallback={<ErrorState message="Failed to load user" />}
      onError={(error) => console.error('User page error:', error)}
    >
      <Suspense fallback={<UserSkeleton />}>
        <UserContent />
      </Suspense>
    </ErrorBoundary>
  );
}

function UserContent() {
  // useSuspenseQuery throws promise while loading
  const { data: user } = useSuspenseUserQuery(userId);

  return <UserProfile user={user} />;
}
```

**Suspense Best Practices**:
- Wrap Suspense in ErrorBoundary
- Use skeleton screens as fallbacks
- Don't use Suspense for user-triggered loading (use local loading states)
- Combine with router loaders for instant navigation

### 5. Custom Hooks

```typescript
import { useState, useCallback } from 'react';

export function useDisclosure(initialState = false) {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, open, close, toggle };
}

// Usage
function MyComponent() {
  const modal = useDisclosure();

  return (
    <>
      <button onClick={modal.open}>Open Modal</button>
      <Modal isOpen={modal.isOpen} onClose={modal.close}>
        Content
      </Modal>
    </>
  );
}
```

**Hook Best Practices**:
- Prefix with `use`
- Return object with named properties
- Memoize callbacks with useCallback
- Document with TypeScript types
- Keep focused on single responsibility

### 6. State Management

#### TanStack Query (Server State)

```typescript
// For server data that can be refetched
const { data: users } = useUsersQuery();
const { mutate: updateUser } = useUpdateUserMutation();
```

#### Jotai (Simple Client State)

```typescript
import { atom, useAtom } from 'jotai';

// Atom definition
export const themeAtom = atom<'light' | 'dark'>('light');

// Usage
function ThemeToggle() {
  const [theme, setTheme] = useAtom(themeAtom);

  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Toggle Theme
    </button>
  );
}
```

#### Zustand (Complex Client State)

```typescript
import { create } from 'zustand';

interface UserStore {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));

// Usage
function UserMenu() {
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);

  return <button onClick={logout}>{user?.name}</button>;
}
```

**State Management Guidelines**:
- **Server state** → TanStack Query
- **Simple global state** → Jotai
- **Complex global state** → Zustand
- **Local component state** → useState

### 7. MUI Styling

```typescript
import { Box, Typography, styled } from '@mui/material';

// Styled components
const StyledCard = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.shadows[2],

  '&:hover': {
    boxShadow: theme.shadows[4],
  },
}));

// Inline sx prop
function UserCard({ user }: { user: User }) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 1,
        bgcolor: 'background.paper',
        boxShadow: 2,
        '&:hover': {
          boxShadow: 4,
        },
      }}
    >
      <Typography variant="h6">{user.name}</Typography>
    </Box>
  );
}
```

**Styling Best Practices**:
- Use `sx` prop for one-off styles
- Use `styled()` for reusable components
- Reference theme values (spacing, colors, shadows)
- Avoid hardcoded values

## Resources

- [Component Patterns](./resources/frontend-components.md)
- [TanStack Query Guide](./resources/frontend-tanstack-query.md)
- [TanStack Router Guide](./resources/frontend-tanstack-router.md)
- [Suspense and Error Boundaries](./resources/frontend-suspense.md)
- [Custom Hooks Library](./resources/frontend-custom-hooks.md)
- [MUI Theming](./resources/frontend-mui-theming.md)
- [Performance Optimization](./resources/frontend-performance.md)

## Common Mistakes to Avoid

1. ❌ Using `any` type
2. ❌ Not wrapping Suspense in ErrorBoundary
3. ❌ Using TanStack Query for client-only state
4. ❌ Missing dependency arrays in useEffect/useCallback/useMemo
5. ❌ Prop drilling instead of using context or state management
6. ❌ Not prefetching data in router loaders
7. ❌ Inline callbacks without useCallback (causing unnecessary re-renders)

## TypeScript Best Practices

### Component Props

```typescript
// ✅ Good: Explicit interface
interface UserCardProps {
  user: User;
  onEdit?: (user: User) => void;
  isEditable?: boolean;
}

// ❌ Bad: Inline type
const UserCard: FC<{ user: any; onEdit?: any }> = ...
```

### Event Handlers

```typescript
// ✅ Good: Typed handler
const handleClick = useCallback((event: MouseEvent<HTMLButtonElement>) => {
  // ...
}, []);

// ❌ Bad: Untyped handler
const handleClick = (event: any) => {
  // ...
};
```

### API Responses

```typescript
// ✅ Good: Type from shared DTOs
import { UserDTO } from '@shared/dtos';

const { data } = useQuery<UserDTO>({
  queryKey: ['user'],
  queryFn: userApi.getUser,
});

// ❌ Bad: Inline any
const { data } = useQuery({
  queryKey: ['user'],
  queryFn: userApi.getUser,
}) as any;
```

## Checklist for New Features

- [ ] Component written with functional pattern
- [ ] TypeScript types defined (no `any`)
- [ ] Server state via TanStack Query
- [ ] Client state via appropriate solution (Jotai/Zustand)
- [ ] Suspense + ErrorBoundary for async data
- [ ] Router loader prefetches data
- [ ] Callbacks memoized with useCallback
- [ ] Derived state memoized with useMemo
- [ ] MUI components styled consistently
- [ ] Responsive design tested
- [ ] Tests written (unit + integration)
