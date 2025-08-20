# Student Tracking Application

## Overview

This is a mobile-first student tracking application designed for Android devices. The app allows teachers to manage classes, track student attendance and performance, and generate PDF reports. The system uses a dark theme with specific color coding for different evaluation types (green for positive, red for negative, orange for bonus, blue for absent).

## User Preferences

Preferred communication style: Simple, everyday language.

### UI Design Preferences
- **Evaluation Buttons**: Fixed colors without hover effects (+ green, - red, 5+ orange, G blue)
- **Student Layout**: Single-row layout with checkbox, school number, name, evaluation buttons, and final score
- **File Formats**: Excel uses column format (Col1=School Number, Col2=Full Name), Word/TXT uses "Number - Name" format
- **Manual Entry**: Separate fields for school number and full name
- **Class Management**: Direct input field on homepage instead of modal for adding classes
- **Student Sorting**: Automatic sorting by school number
- **Student Deletion**: Checkbox selection with bulk delete functionality

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for build tooling
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming
- **Mobile-First Design**: Optimized for vertical mobile screens with dark theme

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for CRUD operations
- **File Processing**: Multer for file uploads, with support for Excel, Word, and text files
- **PDF Generation**: PDFKit for generating student evaluation reports
- **Development**: Hot module replacement with Vite integration

### Data Storage Solutions
- **Database**: PostgreSQL with Neon Database serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **In-Memory Fallback**: MemStorage implementation for development/testing

### Database Schema
- **Schools**: Store school information and academic calendar settings
- **Classes**: Organize students into manageable groups
- **Students**: Track individual student information (school number, name, class assignment)
- **Evaluations**: Weekly performance tracking with scoring system (+, -, 5+, G for absent)

### Authentication and Authorization
- **Session Management**: PostgreSQL-based session storage using connect-pg-simple
- **No Authentication**: Currently designed as a single-user application for individual teachers

### Evaluation System Logic
- **Scoring Rules**: 
  - Base score of 100 points per student
  - Minus (-) deducts points, Plus (+) maintains score
  - Five Plus (5+) adds bonus points (capped at 100 total)
  - Absent (G) disables other evaluation options for that week
  - Students limited to one evaluation type per week
- **Weekly Tracking**: Evaluations organized by academic week and year
- **PDF Reports**: Comprehensive class reports showing all weeks and final scores

### File Upload System
- **Bulk Import**: Support for Excel (.xlsx, .xls), Word (.docx, .doc), and text (.txt) files
- **Excel Format**: Column 1 = School Number, Column 2 = Full Name (automatically split into first/last)
- **Word/TXT Format**: "School Number - Full Name" format with automatic parsing
- **Data Parsing**: Automatic extraction of student information with intelligent name splitting
- **Validation**: File type restrictions and data format validation
- **Backward Compatibility**: Still supports legacy formats for seamless migration

## External Dependencies

### Core Framework Dependencies
- **React**: UI framework with hooks and context
- **Express.js**: Backend web application framework
- **TypeScript**: Type safety and development tooling

### Database and ORM
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **drizzle-kit**: Database schema management and migrations

### UI and Styling
- **@radix-ui/***: Accessible UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

### File Processing
- **multer**: File upload middleware
- **xlsx**: Excel file parsing
- **mammoth**: Word document processing
- **pdfkit**: PDF document generation

### Development Tools
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for Node.js
- **@tanstack/react-query**: Server state management
- **wouter**: Lightweight routing library

### Session and Storage
- **connect-pg-simple**: PostgreSQL session store
- **express-session**: Session middleware (implied by pg-simple usage)

### Turkish Language Support
- Application designed for Turkish educational system with Turkish date formatting and academic calendar support