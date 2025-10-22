# Frontend Guideline Document for Podnesia Platform

This document outlines the frontend architecture, design principles, styling approach, component structure, state management, routing, performance optimizations, testing strategies, and other key aspects of the **Podnesia** frontend. It is written in everyday language to ensure clarity and ease of understanding for all team members.

## 1. Frontend Architecture

### Frameworks and Libraries Used
- **Next.js (App Router)**: Our core framework, which handles page routing, server-side rendering (SSR), and API routes all in one place. 
- **React**: The UI library for building interactive components.
- **TypeScript**: Adds type safety across the entire codebase.
- **Tailwind CSS**: Utility-first CSS framework for rapid styling.
- **shadcn/ui**: A set of pre-built, accessible React components styled with Tailwind.
- **Better Auth**: Manages sign-in/sign-up flows, sessions, and role-based authentication.
- **React Query (TanStack Query)** or **SWR**: For fetching, caching, and updating server data in the UI.
- **Context API**: For simple global state (theme, user session) where needed.

### How the Architecture Supports Scalability, Maintainability, and Performance
- **Modular Layouts**: Next.js App Router lets us organize pages, layouts, and shared UI pieces per feature (e.g., `/admin`, `/dashboard`).
- **Component-Driven**: Reusable React components (`Button`, `Table`, `Card`, etc.) keep duplication low and make styling consistent.
- **Type Safety**: TypeScript catches errors early and documents component props and data structures.
- **Tailwind Utility Classes**: Enable consistent styling without long CSS files, and generate only the styles we use.
- **Server-Side Rendering & Incremental Static Regeneration**: Built-in Next.js features allow faster first loads and scalable content updates.
- **Data Fetching Libraries**: React Query or SWR handle caching, deduplication, and background revalidation for smoother UX.

## 2. Design Principles

- **Usability**: Components follow familiar patterns (forms, tables, modals). We ensure clear labels, concise instructions, and visible feedback (e.g., toasts for success or error states).
- **Accessibility**: All interactive elements (buttons, inputs, dialogs) use proper ARIA attributes. Color contrasts meet WCAG AA standards. Keyboard navigation is fully supported.
- **Responsiveness**: Layouts adapt gracefully from mobile to desktop using Tailwind’s responsive utilities (e.g., `sm:`, `md:`, `lg:`).
- **Consistency**: A shared design system (shadcn/ui + Tailwind config) ensures that spacing, typography, and colors remain uniform across screens.

### Applying Principles in UI Design
- **Forms** use clear labels, inline validation messages, and logical tab order.
- **Tables** show column headers, row stripes, and action buttons with meaningful icons and tooltips.
- **Navigation** highlights the current page in the sidebar and header, providing context to the user.
- **Modals & Dialogs** trap focus, announce titles to screen readers, and allow Escape key to close.

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS**: Utility-first, so styles live alongside markup in class names.
- **BEM-inspired Naming**: For custom CSS modules or component-specific styles, we follow a simple `Block__Element--Modifier` pattern.
- **No Pre-Processors**: We rely on Tailwind’s built-in theming and plugin ecosystem instead of SASS.

### Theming
- **Light & Dark Modes**: Configured in `tailwind.config.js` under the `darkMode: 'class'` strategy. A theme toggle in the header switches the `class` on `<html>`.
- **CSS Variables**: Defined for key colors and spacing to allow runtime adjustments if needed.

### Visual Style
- Style: **Modern Flat Design** with subtle shadows and rounded corners for depth.
- Glassmorphism is not used to keep the UI clear and minimal.

### Color Palette
Primary and secondary colors plus neutrals:
```
--color-primary:   #4F46E5;  // Indigo 600
--color-primary-50: #EEF2FF;
--color-secondary: #F97316; // Orange 500
--color-gray-900:  #111827;
--color-gray-700:  #374151;
--color-gray-500:  #6B7280;
--color-gray-200:  #E5E7EB;
--color-white:     #FFFFFF;
--color-black:     #000000;
```

### Typography
- **Font Family**: `Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
- **Font Weights**: 400 (regular), 500 (medium), 700 (bold).

## 4. Component Structure

### Organization and Reuse
- **`/components/ui/`**: Shared presentational components (buttons, inputs, badges) powered by shadcn/ui.
- **`/components/layout/`**: `Sidebar.tsx`, `Header.tsx`, `Footer.tsx` housing global layout elements.
- **`/components/features/{FeatureName}/`**: Feature-specific components (e.g., `ContainerTable`, `ServerCard`) grouped by domain.

### Benefits of Component-Based Architecture
- **Maintainability**: Updating a button style in one place cascades everywhere.
- **Testability**: Each component can be tested in isolation.
- **Discoverability**: A clear folder structure means new team members can quickly find what they need.

## 5. State Management

### Libraries and Patterns
- **React Query (or SWR)**: Handles server state (fetching, caching, background revalidation).
- **React Context API**: Manages lightweight global state (theme, authenticated user info).
- **Local Component State**: `useState` or `useReducer` for form inputs, toggle switches, and other transient states.

### Sharing State Across Components
- **Query Caching**: Components reading the same data share the cached result automatically.
- **Context Providers**: Wrapped around the App layout to expose `AuthContext` and `ThemeContext` to any component.
- **Custom Hooks**: Encapsulate common logic (e.g., `useCurrentUser()`, `useTheme()`, `useContainers()`).

## 6. Routing and Navigation

### Routing Library
- **Next.js App Router**: Files under `/app` map directly to URL routes. Dynamic segments (`[id]`) and nested layouts allow complex page hierarchies.

### Navigation Structure
- **Sidebar**: Shows links based on user role (`Admin`: Servers, Users, Billing, Tickets; `User`: My Containers, Templates, Billing).
- **Header**: Contains theme toggle, user dropdown, and global search.
- **Page Layouts**: Each feature folder defines its own `layout.tsx` for consistent headers and sidebars, plus `page.tsx` for content.
- **Protected Routes**: Middleware (`middleware.ts`) checks the user’s role and redirects unauthorized users.

## 7. Performance Optimization

- **Code Splitting & Lazy Loading**: Dynamic imports (`next/dynamic`) for heavy components (charts, rich text editors).
- **Image Optimization**: Next.js `<Image>` component automatically serves optimized formats.
- **CSS Purging**: Tailwind removes unused styles in production builds to keep CSS bundles small.
- **Prefetching**: Next.js prefetches linked pages in the background (`<Link prefetch>` by default).
- **Memoization**: `React.memo` and `useMemo` for expensive calculations or stable component props.

These practices lead to faster page loads, snappier interactions, and reduced data usage.

## 8. Testing and Quality Assurance

### Unit Tests
- **Jest** with **React Testing Library**: Test individual components, hooks, and utilities.
- **Mocking**: Use `@testing-library/jest-dom` and `msw` (Mock Service Worker) to simulate API responses.

### Integration Tests
- Combine multiple components and test user flows within a feature (e.g., filling out and submitting a form, then verifying results). 

### End-to-End (E2E) Tests
- **Playwright** or **Cypress**: Automate real user scenarios: sign-up, sign-in, create container, view billing history.

### Linting and Formatting
- **ESLint**: Enforce code quality rules and catch errors early.
- **Prettier**: Standardize formatting across the team.
- **Pre-commit Hooks**: `lint-staged` ensures only clean code is committed.

## 9. Conclusion and Overall Frontend Summary

The Podnesia frontend is built on a modern, scalable stack driven by **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**. We follow component-driven development with clear folder conventions and leverage strong typing for maintainability. Design principles—usability, accessibility, responsiveness, and consistency—guide every UI decision. Performance is optimized through code splitting, SSR, and purged CSS. State is managed predictably via React Query and Context API. Routing is intuitive with the App Router, and security is enforced through middleware and role-based checks.

Testing at all levels (unit, integration, E2E) combined with linting ensures reliability and developer confidence. This guideline provides a unified approach for all contributors, aligning with Podnesia’s goal of delivering a robust container orchestration platform with an outstanding user experience.