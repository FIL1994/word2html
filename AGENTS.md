# AGENTS.md

This file provides guidelines for agentic coding agents working on this repository.

## Project Overview

Word to Clean HTML converter built with React 19, TypeScript, Vite, and Tailwind CSS. The application allows users to paste Word content and converts it to clean, semantic HTML.

## Build, Lint, and Format Commands

### Core Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint on the codebase
- `npm run typecheck` - Run TypeScript compiler checks without emitting files
- `npm run preview` - Preview production build locally

### Formatting

- `npm run format` - Format code with oxfmt
- `npm run format:check` - Check if code is formatted correctly
- `npm run fmt` - Alias for format command

### Testing

- This project currently has no test framework configured. If adding tests, use Vitest (Vite's native test runner) and add test commands to package.json.

## Tech Stack

- **Framework**: React 19.2.3
- **Build Tool**: Vite 7.3.1
- **Language**: TypeScript 5.9.3 (strict mode)
- **Styling**: Tailwind CSS 3.4.19
- **Linting**: ESLint 9.39.2
- **Formatting**: oxfmt 0.23.0
- **Icons**: lucide-react 0.562.0

## Code Style Guidelines

### Imports

- Use ES6 imports with named exports for utilities: `import { useState, useEffect } from "react"`
- Use default exports for React components: `export default function App() {}`
- Use named exports for utility functions: `export function prettyPrintHtml() {}`
- Order imports: React/hooks first, then third-party, then local modules
- Avoid default imports from React (`import React from "react"`)

### Component Structure

- Use functional components with hooks
- Define component with `function ComponentName()` or `const ComponentName = () => {}`
- For complex components, prefer `function` declaration for better hoisting
- Place hooks at the top of the component before any other code
- Event handlers follow hooks, then render logic
- Return JSX at the bottom with proper indentation

### TypeScript

- Use TypeScript strict mode (enforced in tsconfig)
- Type all function parameters and return types
- Use `interface` for object shapes, `type` for unions/aliases
- Use generics when appropriate
- Avoid `any` - use `unknown` or proper types instead
- Use `as` type assertions sparingly
- Use `!` non-null assertion only when absolutely certain

### Naming Conventions

- Components: PascalCase (`App.tsx`, `UserProfile.tsx`)
- Functions: camelCase (`handleConvert`, `processNode`)
- Variables: camelCase (`removeLineBreaks`, `cleanHtml`)
- Constants: UPPER_SNAKE_CASE for truly immutable values
- Booleans: Start with `is`, `has`, `should` (`isVisible`, `hasError`)
- Event handlers: Start with `handle` (`handleClick`, `handleSubmit`)

### Error Handling

- Use try-catch for async operations that may fail
- Validate user inputs before processing
- Use type guards for runtime type checking
- Gracefully handle missing DOM elements
- Use optional chaining (`?.`) for potentially null/undefined values

### React Patterns

- Use `useRef` for DOM access and persistent values
- Use `useState` for component state
- Use `useEffect` for side effects (API calls, subscriptions)
- Use `useCallback` for event handlers passed as props
- Use `useMemo` for expensive computations
- Never modify props directly
- Always use functional state updates when new state depends on old state

### JSX/HTML

- Use self-closing tags for elements without children
- Use className (not class) for Tailwind classes
- Use proper HTML semantics (p, h1-h6, ul, ol, li, etc.)
- Avoid inline styles - use Tailwind utility classes
- Use proper ARIA labels for accessibility
- Escape user-provided content in JSX, use `dangerouslySetInnerHTML` only when necessary

### Formatting

- oxfmt handles code formatting automatically
- Use 2 spaces for indentation
- Use single quotes for strings
- Use semicolons
- Add trailing commas in multi-line arrays/objects
- Use parentheses around multi-line JSX returns

### State Management

- For simple state, use `useState`
- For derived state, compute during render
- Sync URL state with checkbox state (see App.tsx:26-47)
- Use `useEffect` for URL synchronization

### DOM Manipulation

- Use `contentEditable` for rich text editing
- Use `document.execCommand` for formatting (deprecated but widely supported)
- Use `DOMParser` for parsing HTML strings
- Process DOM nodes recursively for tree traversal

### Comments

- Do NOT add comments to code (per team convention)
- Let the code be self-documenting through clear naming
- Exception: complex business logic may need brief explanations

### Performance

- Use `requestAnimationFrame` for DOM updates after paste
- Debounce expensive operations
- Memoize expensive calculations with `useMemo`
- Lazy load components if needed
- Use proper dependency arrays in `useEffect` and `useCallback`

## File Structure

```
src/
├── App.tsx          # Main application component
├── main.tsx         # Application entry point
├── prettyPrintHtml.ts  # HTML formatting utility
└── vite-env.d.ts    # Vite TypeScript definitions
```

## Git Workflow

- Always run `npm run lint` and `npm run typecheck` before committing
- Run `npm run format` to ensure consistent formatting
- The project is a private repository with no public visibility
- Main branch may have different naming convention - verify before pushing

## Dependencies

- Keep dependencies minimal
- Use peer dependencies when possible
- Before adding new dependencies, check if existing ones can solve the problem
- Prefer native browser APIs over libraries when possible (e.g., `navigator.clipboard` over clipboard libraries)

## Tailwind CSS Guidelines

- Use Tailwind utility classes for all styling
- Follow standard Tailwind naming conventions
- Use responsive prefixes (`md:`, `lg:`) as needed
- Use state prefixes (`hover:`, `focus:`) for interactions
- Prefer semantic color scales (slate, blue, etc.) over arbitrary values
- Use arbitrary values (`[calc(100vh-16rem)]`) only when Tailwind utilities don't suffice

## Browser Compatibility

- Target ES2020+ browsers
- Use modern JavaScript features (arrow functions, template literals, destructuring)
- No need for IE11 or older browser support
- Test in modern browsers (Chrome, Firefox, Safari, Edge)
