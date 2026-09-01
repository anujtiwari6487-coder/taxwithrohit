# TaxwithRohit Full-Stack Upgrade Roadmap

The goal is to move from a static design replica to a functional business application with backend persistence, lead management, and proper data mapping.

## Data Model: Leads (`leads` table)
| Field | Type | Description |
|---|---|---|
| id | serial | Primary Key |
| name | varchar(255) | Client full name (required) |
| phone | varchar(20) | Contact number (required) |
| email | varchar(255) | Optional for header/footer leads, required for full contact |
| message | text | Client inquiry (required) |
| status | varchar(50) | 'new', 'contacted', 'resolved' (default: 'new') |
| created_at | timestamp | Auto-generated submission time |

## Implementation Steps

### Phase 1: Infrastructure
- [x] Upgrade project to `web-db-user` using `webdev_add_feature`
- [x] Initialize database schema for `leads`, `users`, and `documents`

### Phase 2: Backend Development
- [x] Create typed public tRPC lead procedure with validation (Zod)
- [x] Map frontend fields to backend schema
- [x] Implement error handling and success responses
- [x] Add role-based procedures for Lead Assignment and Document Tracking

### Phase 3: Frontend Integration
- [x] Refactor `ContactForm` to use the typed tRPC mutation for API submission
- [x] Add loading states and visual feedback (Toasts)
- [x] Ensure all forms (Hero and final contact band) map correctly to the same endpoint
- [x] Implement functional Customer, CA, and Admin dashboards

### Phase 4: Verification & Testing
- [x] Test valid submission mapping without inserting fixture data (Vitest mock)
- [x] Test invalid submission (validation errors) in unit and real HTTP request
- [x] Verify responsive layout and HMR stability
- [x] Final production build and checkpoint

## Authentication & Role-Based Access
- [x] Implement production-ready onboarding flow (RoleSelection page)
- [x] Establish robust useEffect-based navigation guards for protected routes
- [x] Implement Lead Assignment system (Admin -> CA)
- [x] Implement Document Tracking system (Customer -> CA/Admin)
- [x] Verify role persistence and account creation end-to-end (Verified via script)
- [x] Enforce server-side validation for Lead Assignment (CA role check)
- [x] Replace simulated document tracking with real file storage logic (S3 upload)
- [x] Fix CA lead status actions (add CA-authorized procedure)
- [x] Add end-to-end tests for onboarding and role-specific dashboards (Vitest + Verification script)

## Final Handover
- [ ] Final sync to GitHub repository
- [ ] User to verify onboarding and dashboard flows in live preview
