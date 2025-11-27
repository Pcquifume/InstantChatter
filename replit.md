# LiveChat - Real-Time Messaging Application

## Overview

LiveChat is a real-time chat application that enables instant messaging between multiple users. Built with a modern tech stack, it provides a Discord/Slack-inspired interface with WebSocket-based communication for live updates. The application features a two-screen flow: username entry followed by the main chat interface with message history, online user tracking, and real-time message delivery.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Custom Vite setup for middleware mode integration with Express backend

**UI Component Library**
- shadcn/ui components built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Component variants using class-variance-authority for consistent styling patterns
- Custom design system defined in `design_guidelines.md` emphasizing readability and real-time interaction feedback

**State Management & Data Fetching**
- TanStack React Query for server state management
- Custom WebSocket hook (`useChat`) for real-time communication management
- Local React state for UI-specific state (username entry, connection status)

**Routing & Navigation**
- Client-side routing handled through conditional rendering in `App.tsx`
- Two-screen architecture: username entry screen and chat interface
- No complex routing library - simple state-based view switching

### Backend Architecture

**Server Framework**
- Express.js HTTP server with custom middleware for logging and request handling
- HTTP server wrapped to support both REST endpoints and WebSocket connections
- Development mode uses Vite middleware for hot module replacement
- Production mode serves pre-built static files

**WebSocket Communication**
- ws library for WebSocket server implementation
- Custom message protocol defined in shared schema using discriminated unions
- In-memory client connection tracking with Map data structure
- Message history buffer (max 100 messages) stored in-memory
- Broadcast mechanism for real-time message distribution to all connected clients

**Data Storage Strategy**
- In-memory storage implementation (`MemStorage` class)
- No persistent database - data resets on server restart
- User data stored temporarily in memory Map structures
- Message history maintained in array with configurable limit
- Drizzle ORM configured for future PostgreSQL integration (currently unused)

**Session & Authentication**
- No formal authentication system - username-based identification only
- Users identified by randomly generated UUIDs
- No password or credential validation
- Session data managed in-memory through WebSocket connections

### Real-Time Communication Protocol

**Message Types**
- `join`: User connects with username
- `leave`: User disconnects
- `message`: User sends chat message
- `chat`: Server broadcasts message to all clients
- `users`: Server broadcasts updated online user list
- `history`: Server sends message history to newly connected client

**Connection Lifecycle**
1. Client establishes WebSocket connection
2. Client sends join message with username
3. Server assigns UUID, stores connection, sends message history
4. Server broadcasts updated user list to all clients
5. Ongoing message exchange and real-time updates
6. On disconnect, server removes client and broadcasts updated user list

### External Dependencies

**UI Component Libraries**
- @radix-ui/* packages for accessible UI primitives (dialogs, dropdowns, popovers, etc.)
- lucide-react for consistent iconography
- tailwindcss for utility-first styling
- class-variance-authority and clsx for dynamic className composition

**Development Tools**
- TypeScript for static type checking across frontend and backend
- esbuild for server-side bundling in production
- tsx for TypeScript execution in development

**Data Validation**
- Zod for runtime schema validation
- drizzle-zod for type-safe database schema definitions (prepared for future use)

**Real-Time Communication**
- ws (WebSocket library) for bidirectional client-server communication
- Custom protocol implementation without external message queue or pub/sub system

**Planned Database Integration**
- Drizzle ORM configured for PostgreSQL via @neondatabase/serverless
- Schema defined in `shared/schema.ts` but not currently connected
- Migration system configured via drizzle-kit (not yet used)
- Database would replace in-memory storage for persistence

**Additional Utilities**
- date-fns for timestamp formatting
- nanoid for unique identifier generation
- react-hook-form with @hookform/resolvers for future form implementations