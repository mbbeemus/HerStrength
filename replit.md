# HerStrength - Menstrual Cycle & Training App

## Overview

HerStrength is a web application designed to help women aged 18-29 optimize their training and lifestyle choices based on their menstrual cycle phases. The app tracks period dates, workout activities, and symptoms while providing phase-specific recommendations for exercise and recovery. Users can log their menstrual periods, workouts, and daily symptoms, then view this data through an intuitive calendar interface that color-codes different cycle phases (menstrual, follicular, ovulatory, luteal).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing**: React single-page application using Wouter for client-side routing. The app follows a mobile-first responsive design pattern with a bottom navigation bar for mobile devices and standard layouts for desktop viewing.

**UI Component Library**: Built on Radix UI primitives with Shadcn/ui components styled using Tailwind CSS. The design system emphasizes feminine strength through a phase-specific color palette:
- Hot Pink (#FF69B4) for menstrual phase and primary actions
- Cornflower Blue (#6495ED) for luteal phase and secondary actions
- Phase-specific colors for follicular (green) and ovulatory (yellow/gold) phases
- Light background (#F0F4F8) with dark text for optimal readability

**State Management**: TanStack React Query handles all server state and data fetching with aggressive caching strategies (staleTime: Infinity, no automatic refetching). Form state is managed locally using React Hook Form with Zod schema validation.

**Key Pages**:
- Authentication flows (login, signup, onboarding)
- Home dashboard with current phase card and calendar view
- Workouts log and tracking
- Symptoms log and tracking  
- Profile management for cycle settings

### Backend Architecture

**Server Framework**: Express.js with TypeScript, serving as both API server and static file server for the built frontend assets.

**Session Management**: Express-session with cookie-based authentication. Sessions store userId and persist for 7 days. Password hashing uses SHA-256 (basic implementation suitable for replacement with bcrypt in production).

**API Design**: RESTful JSON API with routes organized by functionality:
- `/api/auth/*` - Authentication endpoints (signup, login, logout, current user)
- `/api/user/*` - User-specific data (onboarding, cycle data, profile updates)
- `/api/logs/*` - CRUD operations for workout, symptom, and period logs

**Data Access Layer**: Abstract storage interface (`IStorage`) with in-memory implementation (`MemStorage`). This abstraction allows easy swapping to database-backed storage without changing API routes.

**Cycle Calculation Logic**: Core business logic calculates current cycle phase based on last period start date, cycle length (default 28 days), and period duration (default 5 days). Phase boundaries:
- Menstrual: Days 1-P (where P = period duration)
- Follicular: Days P+1 to CL-14 (where CL = cycle length)
- Ovulatory: Days CL-13 to CL-7
- Luteal: Days CL-6 to CL

Each phase provides specific workout recommendations and hormonal state descriptions.

### Data Storage

**Current Implementation**: In-memory storage using Map structures for rapid prototyping and development. Data includes:
- Users (id, email, password hash, firstName, lastName)
- Cycle Data (userId, age, lastPeriodStart, cycleLength, periodDuration, goals, onboardingComplete)
- Log Entries (userId, date, type, data as JSONB)

**Database Schema (Prepared)**: Drizzle ORM configuration ready for PostgreSQL migration:
- Schema defined in `shared/schema.ts` with proper relationships
- Tables: users, cycle_data, log_entries
- Zod schemas auto-generated from Drizzle tables for runtime validation
- Foreign key relationships between users and their data

**Migration Path**: The application is structured to easily migrate from MemStorage to PostgreSQL by:
1. Provisioning Neon/PostgreSQL database
2. Running `npm run db:push` to sync schema
3. Creating database-backed storage implementation of IStorage interface
4. Updating storage instantiation in server/routes.ts

### External Dependencies

**UI Component Libraries**:
- Radix UI - Accessible, unstyled component primitives for dialogs, popovers, forms, navigation
- Shadcn/ui - Pre-styled components built on Radix following design system conventions
- Tailwind CSS - Utility-first styling with custom theme extending base colors

**Form & Validation**:
- React Hook Form - Client-side form state management with minimal re-renders
- Zod - Runtime schema validation shared between client and server
- @hookform/resolvers - Bridges React Hook Form with Zod validation

**Date Handling**:
- date-fns - Lightweight date manipulation for cycle calculations and formatting
- react-day-picker - Calendar UI component used in date selection dialogs

**Database (Prepared)**:
- Drizzle ORM - Type-safe ORM with PostgreSQL dialect configured
- @neondatabase/serverless - Serverless PostgreSQL driver for Neon database
- drizzle-zod - Automatic Zod schema generation from Drizzle tables

**Development Tools**:
- Vite - Fast build tool with HMR, serving React frontend in development
- tsx - TypeScript execution for development server
- esbuild - Production bundling for server code

**Session & Authentication**:
- express-session - Server-side session management
- connect-pg-simple - PostgreSQL session store (configured but using default memory store)

**API & State**:
- TanStack React Query - Server state management with intelligent caching
- Wouter - Lightweight React routing library (< 2KB)