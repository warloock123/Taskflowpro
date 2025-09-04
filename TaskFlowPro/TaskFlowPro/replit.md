# TaskFlow Pro - Premium Task Management Dashboard

## Overview

TaskFlow Pro is a modern, premium task management dashboard application built with a full-stack TypeScript architecture. The system features a React frontend with a sophisticated glassmorphism design, Express.js backend, and PostgreSQL database integration. The application provides role-based access control with different user types (CLT employees, lawyers, and administrators), comprehensive task management capabilities, and an integrated timer system for productivity tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using functional components and hooks
- **Vite Build System**: Fast development server and optimized production builds
- **UI Framework**: Custom component library built on Radix UI primitives with shadcn/ui design system
- **Styling**: Tailwind CSS with custom glassmorphism effects and premium gradient designs
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Express.js Server**: RESTful API with TypeScript support
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Schema Validation**: Zod schemas shared between frontend and backend
- **Authentication**: Simple credential-based authentication with role-based access
- **Session Management**: In-memory storage with planned PostgreSQL session store

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **ORM Configuration**: Drizzle kit with migrations support
- **Local Storage**: Browser localStorage for client-side data persistence and offline functionality
- **Session Storage**: Connect-pg-simple for production session management

### Authentication and Authorization
- **User Types**: Three distinct roles (CLT, Advogado, Admin) with different feature access
- **Access Control**: Role-based restrictions (e.g., lawyers cannot use timer functionality)
- **Storage**: User sessions managed through localStorage and planned server-side sessions
- **Security**: Basic credential validation with expansion planned for enhanced security

### Key Features and Components
- **Task Management**: Full CRUD operations with categories, priorities, and status tracking
- **Timer System**: Integrated productivity timer (restricted for certain user types)
- **Analytics Dashboard**: Task statistics and productivity metrics
- **Responsive Design**: Mobile-first approach with collapsible sidebar
- **Real-time Updates**: Optimistic updates with server synchronization
- **Export Functionality**: Data export capabilities for reporting

### Design System
- **Glass Effect UI**: Modern glassmorphism design with transparency and blur effects
- **Premium Gradients**: Custom gradient system for visual hierarchy
- **Dark Theme**: Sophisticated dark mode with accent colors
- **Animations**: Smooth transitions and micro-interactions
- **Typography**: Inter font family with proper hierarchy

## External Dependencies

### Core Technologies
- **@neondatabase/serverless**: PostgreSQL serverless database connectivity
- **drizzle-orm**: Type-safe database ORM with PostgreSQL dialect
- **drizzle-kit**: Database migration and schema management tools

### UI and Styling
- **@radix-ui/***: Comprehensive primitive component library for accessibility
- **tailwindcss**: Utility-first CSS framework with custom configuration
- **class-variance-authority**: Type-safe variant management for components
- **clsx**: Conditional CSS class management utility

### State Management and Data Fetching
- **@tanstack/react-query**: Server state management and caching
- **@hookform/resolvers**: Form validation integration
- **react-hook-form**: Performant form handling library

### Development and Build Tools
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for Node.js development
- **esbuild**: Fast JavaScript bundler for production builds

### Additional Libraries
- **wouter**: Lightweight routing library for React
- **date-fns**: Date manipulation and formatting utilities
- **cmdk**: Command palette component for enhanced UX
- **embla-carousel-react**: Carousel component for content display

### Planned Integrations
- **Session Management**: PostgreSQL-based session storage for production
- **Enhanced Security**: JWT tokens and encrypted data storage
- **Real-time Features**: WebSocket integration for live updates
- **Export Services**: Advanced reporting and data export capabilities