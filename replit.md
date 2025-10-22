# RNC System

## Overview

The RNC System is a comprehensive web application for managing "Registro de Não Conformidade" (Non-Conformity Records) - a quality management system for tracking and resolving issues in corporate environments. The system provides structured workflows for creating, analyzing, and tracking non-conformity records with built-in root cause analysis tools and action planning capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (January 2025)

### SLA Configuration Interface - Complete Implementation
- **Date**: January 10, 2025
- **Changes**: Added comprehensive SLA configuration interface with real-time updates
  - Added new "SLA" tab in Configurações (Settings) page for managing deadline days by severity
  - Created SLAConfigCard component with inline editing for each severity's deadline days
  - Displays all severities with color-coded cards showing current deadline in days
  - Edit mode allows updating deadline days (1-365) with save/cancel buttons
  - Fixed cache invalidation: uses `invalidateQueries` with `refetchType: 'active'` + `refetchQueries` on both cache variants
  - Added `staleTime: 0` and `gcTime: 0` to force fresh data fetching without cache
  - Auto-calculates deadline date when RNC is approved: current date + configured SLA days
  - ApproveRncModal uses `useEffect` to automatically calculate deadline when severity changes
  - Admin can manually adjust the deadline date if needed during approval
  - Updated PUT endpoint /api/config/severities/:id to accept deadlineDays field
  - Removed JSON.stringify duplicates from apiRequest calls (apiRequest handles it automatically)
  - Real-time updates: SLA changes reflect immediately in all open views including approval modals

### Bug Fixes & Export Feature
- **Date**: January 10, 2025
- **Changes**: Fixed critical bugs and added CSV export functionality
  - Fixed form null error in Configurações page when activeTab === "n8n" (wrapped Form in conditional rendering)
  - Added CSV export functionality to RNC list page with handleExport() function
  - Export includes columns: ID, Título, Departamento, Gravidade, Status, Workflow, Data de Criação, Criado Por
  - Export file naming format: rncs_export_YYYY-MM-DD.csv
  - User toggle (ativar/desativar) already working correctly with toggleUserStatusMutation
  - All workflow errors resolved - system running smoothly

### Date Picker for Deadline & Motivos Configuration
- **Date**: January 10, 2025
- **Changes**: Improved approval workflow with calendar date picker and added Motivos configuration
  - Changed "Prazo para Resposta" from numeric days input to calendar date picker in ApproveRncModal
  - Implemented Calendar and Popover components for date selection with Portuguese (BR) locale
  - Disabled past dates in calendar picker to ensure only future deadlines can be selected
  - Updated backend /api/rncs/:id/approve route to receive deadlineDate directly from frontend
  - Backend now applies admin-selected severity and deadline date (not auto-calculated)
  - Deadline date already properly linked to Plano de Ação page (displays as "Prazo: {date}")
  - Confirmed "Motivos" (reasons) configuration already exists in settings - accessible via Configurações > Motivos tab
  - Modal now shows 3 fields: Gravidade (severity dropdown), Data Limite para Resposta (calendar picker), Observações (optional text)

### Simplified Approval Workflow - Integrated into RNC List  
- **Date**: January 10, 2025
- **Changes**: Streamlined approval process by integrating it directly into the RNC list view
  - Removed standalone aprovacoes.tsx page and /aprovacoes route
  - Removed "Aprovações" menu item from sidebar
  - Fixed modal layout with scrollable content area to ensure all fields are visible
  - Removed duplicate ApproveRejectModals.tsx component (was conflicting)
  - Cleaned up ViewRncModal to remove unused approval/rejection state and imports
  - Fixed snake_case to camelCase conversion in getAllRncs(), getRnc(), getRncsByStatus(), and getRncsByDepartment() methods
  - Updated RNC list cards to reflect complete workflow: Total → Aguardando Plano de Ação → Aguardando Avaliação → Concluídas
  - Complete Workflow: User creates RNC → Admin approves (sets severity/deadline via calendar) → Assigned user responds with 5W2H/Ishikawa → Requester evaluates → RNC concluded
  - Deadline tracking: System automatically marks RNCs as "Vencida" (overdue) in Dashboard if not responded within deadline

### Complete Workflow Implementation
- **Date**: January 8, 2025
- **Changes**: Implemented complete RNC workflow with approval process and email notifications
  - Added workflow status fields to RNC schema: workflowStatus, approverId, approvalDate, deadlineDate, responseDate, efficacyEvaluated, efficacyEvaluationDate, efficacyResult
  - Added deadlineDays field to severities table to define response deadlines based on severity level
  - Created usePermissions hook for role-based access control (Admin vs Common User)
  - Implemented admin-only access to configurations page with clear access denied message
  - Created workflow routes: approve, reject, respond, and evaluate endpoints
  - Implemented automatic user filtering - common users see only their RNCs (created by them, assigned to them, or requested by them)
  - Created n8n webhook integration for email notifications when RNCs are assigned or need evaluation
  - Added workflow status cards to Dashboard: Awaiting Approval, In Action Plan, Awaiting Evaluation, Overdue
  - Implemented automatic overdue detection - RNCs past deadline are marked as "em_atraso" in dashboard stats
  - Backend now calculates deadlines based on severity and automatically sends notifications via n8n webhook

### Active/Inactive Toggle System - Complete Fix
- **Date**: January 8, 2025
- **Changes**: Completely fixed the active/inactive toggle functionality with modern UI
  - Fixed snake_case to camelCase conversion in all storage layer methods (getAllDepartments, getAllSeverities, getAllStatuses, getAllReasons, getAllUsers)
  - Fixed all create and update methods to return properly formatted camelCase data
  - Added dynamic React key (`${item.id}-${item.isActive}`) to force component re-render when toggle state changes
  - Implemented modern iOS-style toggle switch with gradient colors and smooth animations
  - Added proper cache invalidation for both includeInactive=true and includeInactive=false queries
  - Improved DELETE error handling with clear messages for non-existent items
  - Removed unused action-plans-original.tsx file
  - Toggle now visually updates immediately when clicked with green gradient for active and gray for inactive

### 5W2H Action Plans Implementation 
- **Date**: January 8, 2025
- **Changes**: Completely implemented 5W2H methodology for action plans management
  - Created comprehensive action plans interface with 7 structured fields (What, Why, Who, When, Where, How, How Much)
  - Implemented professional modal design with color-coded labels for each 5W2H component
  - Added responsive grid layout for displaying action plans with visual 5W2H breakdown
  - Created both creation and editing modals with consistent 5W2H structure
  - Added field validation with required fields (What, Why, Who, When) clearly marked
  - Integrated with existing RNC system for plan association and tracking
  - Updated interface to use corporate Grupo OPUS colors and branding

### Visual Identity Implementation - Grupo OPUS Brand
- **Date**: January 8, 2025
- **Changes**: Implemented complete corporate visual identity for Grupo OPUS
  - Updated primary colors: Dark blue (#3d5a80) and light gray/blue (#9ca3af)
  - Added Grupo OPUS logos to header navigation and login page using @assets/ syntax
  - Replaced generic blue theme with company brand colors throughout CSS variables
  - Updated header component with company logo and improved layout
  - Simplified system name to show only "RNC" instead of "RNC Management"
  - Sidebar redesigned with OPUS logo as main element and "RNC" text below when expanded
  - Removed redundant "Departamento/Área" field from RNC creation form
  - Simplified form structure to use "Área Solicitante" and "Departamento Destino" only

## System Architecture

### Frontend Architecture
The client-side is built with **React 18** and **TypeScript**, using a modern component-based architecture. Key design decisions include:

- **Routing**: Uses Wouter for lightweight client-side routing with conditional rendering based on authentication state
- **State Management**: Combines React Query for server state management with local React state for UI interactions
- **UI Framework**: Implements shadcn/ui component library built on Radix UI primitives for accessibility and consistency
- **Styling**: Uses Tailwind CSS with custom CSS variables for theming, supporting light theme with a corporate blue color scheme
- **Forms**: React Hook Form with Zod validation schemas for type-safe form handling and comprehensive validation
- **Build System**: Vite for fast development and optimized production builds with TypeScript support

### Backend Architecture
The server-side follows an **Express.js** REST API pattern with several architectural layers:

- **Server Framework**: Express.js with TypeScript for type safety and modern JavaScript features
- **Database Layer**: Uses Drizzle ORM with PostgreSQL for type-safe database operations and schema management
- **Authentication**: Traditional username/password authentication with JWT tokens stored in HTTP-only cookies
- **Storage Pattern**: Implements a storage interface pattern that supports both in-memory and database storage backends for flexibility
- **API Design**: RESTful endpoints with structured error handling, request logging middleware, and comprehensive route protection

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for schema management and migrations
- **Schema Management**: Type-safe database schemas defined with Drizzle and validated with Zod schemas
- **ORM Configuration**: Uses Neon Database serverless PostgreSQL with connection pooling
- **Migration System**: Drizzle Kit for database schema migrations and version control

### Authentication and Authorization
- **Authentication Provider**: Traditional username/password authentication with bcrypt password hashing
- **Session Management**: JWT tokens stored in HTTP-only cookies with 7-day expiration for security
- **Route Protection**: Custom middleware-based authentication checks on API endpoints and client-side route guards
- **User Management**: Local user creation and management with role-based access control (admin/user roles)
- **Security**: Secure cookie configuration and token validation for all protected routes

## External Dependencies

### Core Technologies
- **Database**: Neon Database (serverless PostgreSQL) for production data storage
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Authentication**: JWT (jsonwebtoken) for token-based authentication
- **Password Security**: bcrypt for secure password hashing and verification

### UI and Frontend Libraries
- **Component Library**: shadcn/ui built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with PostCSS for utility-first styling and responsive design
- **Form Handling**: React Hook Form with Hookform Resolvers for comprehensive form management
- **State Management**: TanStack React Query for server state management and caching
- **Icons**: Lucide React for consistent iconography throughout the application

### Development and Build Tools
- **Build Tool**: Vite with React plugin for fast development and optimized builds
- **TypeScript**: Full TypeScript support across client, server, and shared code
- **Runtime**: tsx for TypeScript execution in development
- **Bundler**: esbuild for production server bundling
- **Development**: Replit-specific plugins for runtime error handling and development tooling