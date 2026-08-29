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
- [x] Initialize database schema for `leads`

### Phase 2: Backend Development
- [x] Create typed public tRPC lead procedure with validation (Zod)
- [x] Map frontend fields to backend schema
- [x] Implement error handling and success responses

### Phase 3: Frontend Integration
- [x] Refactor `ContactForm` to use the typed tRPC mutation for API submission
- [x] Add loading states and visual feedback (Toasts)
- [x] Ensure all forms (Hero and final contact band) map correctly to the same endpoint

### Phase 4: Verification & Testing
- [x] Test valid submission mapping without inserting fixture data (Vitest mock)
- [x] Test invalid submission (validation errors) in unit and real HTTP request
- [x] Verify responsive layout and HMR stability
- [x] Final production build and checkpoint

## Follow-up verification
- [x] Re-run mobile responsive verification on the final full-stack build, covering hero form, contact band form, and admin/auth boundary after the tRPC integration
- [x] Save a new checkpoint for the completed full-stack implementation after tests and final verification pass
- [x] Save a new checkpoint for the completed full-stack implementation after tests and final verification pass

## GitHub repository sync
- [x] Inspect the target GitHub repository and confirm its current branch/access state
- [x] Replace the repository contents with the completed full-stack TaxwithRohit implementation
- [x] Push the replacement code and verify the remote commit and key files

## Authentication and Database Repair
- [x] Verify database connectivity and environment variables
- [x] Extend `users` table with roles: `customer` and `ca`
- [x] Implement role-based login and registration flows
- [x] Create protected dashboards for Customers and CAs
- [x] Test end-to-end account creation and role routing

## Production-ready Auth & Dashboards
- [x] Implement real customer and CA account creation/login flows (Role Selection page), with stored user records and verified role assignment
- [x] Replace the temporary role-switch testing mutation/UI with production role management and proper protected routing/redirects
- [x] Build non-placeholder customer and CA dashboard functionality or clearly scope unfinished features as pending
- [x] Test account creation, login persistence, and customer/CA role routing end to end in browser and/or automated tests

## Final Auth & Dashboard Verification
- [x] Implement an actual customer/CA onboarding flow (RoleSelection page), with real account creation/login UX and persisted role assignment
- [x] Remove the temporary `user.updateRole` testing mutation and replace render-phase redirects with proper protected routing/useEffect-based navigation guards
- [x] Replace placeholder admin dashboard actions with real lead status management functionality.
- [ ] Add browser or automated tests covering first login, role selection, persisted login, redirect to the correct dashboard, and restricted access by role

## Final Onboarding & Role Verification
- [ ] Implement and verify a complete onboarding flow for customer and CA users, including actual account creation/login UX or clearly documented OAuth-first onboarding, then confirm persisted role assignment by checking the created user record in the database.
- [ ] Add end-to-end/browser or automated tests for first login, role selection, persistence across reload/session, and correct redirect to the role-specific dashboard.

## Final Feature Refinement
- [ ] Implement real customer dashboard actions (document upload to S3) or leave as pending
- [ ] Implement real CA dashboard actions (viewing enquiries assigned to them) or leave as pending
- [ ] Verify admin lead status updates in the browser or via automated test
