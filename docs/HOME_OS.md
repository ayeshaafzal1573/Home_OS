# HomeOS - Complete Documentation

> **Vision:** Build a startup-grade household operating system that helps families manage their daily life from a single application.

---

## Table of Contents

1. [What HomeOS Solves](#what-homeos-solves)
2. [System Architecture](#system-architecture)
3. [Tech Stack](#tech-stack)
4. [Mobile Architecture](#mobile-architecture)
5. [Backend Architecture](#backend-architecture)
6. [Database Design](#database-design)
7. [Feature Breakdown](#feature-breakdown)
8. [Notification System](#notification-system)
9. [Authentication Flow](#authentication-flow)
10. [API Reference](#api-reference)
11. [State Management](#state-management)
12. [Deployment](#deployment)

---

## What HomeOS Solves

### The Problem

Modern households face chaos managing daily operations:

- **Scattered information**: Bills in email, expenses in notes, tasks in chat groups, warranties in drawers
- **No visibility**: Family members don't know who paid what, what's due, or what's pending
- **Missed deadlines**: Bills go unpSUPABASE_URLaid, warranties expire, tasks forgotten
- **No budgeting**: Spending happens without tracking or awareness
- **Poor coordination**: "Did you buy milk?" "Who's paying the electricity bill?" "When does the AC warranty expire?"

### The Solution

HomeOS is a **single app** where your entire household collaborates:

| Problem | HomeOS Solution |
|---------|-----------------|
| "When is the electricity bill due?" | Bills module with due dates and auto-reminders |
| "How much did we spend this month?" | Real-time expense tracking with category breakdown |
| "What's on the grocery list?" | Shared grocery lists that family members can update |
| "Who's doing the dishes tonight?" | Task assignment with due dates and status tracking |
| "Where's the AC warranty?" | Document storage for warranties, invoices, insurance |
| "We overspent on groceries" | Budget alerts and spending analytics |
| "The fridge warranty expires next month" | Automatic warranty expiry notifications |
| "I forgot to pay the internet bill" | Push notifications for upcoming and overdue bills |

### Who It's For

- **Families** managing shared expenses and household tasks
- **Roommates** splitting bills and coordinating chores
- **Couples** tracking budget and household responsibilities
- **Anyone** who wants digital organization for their home life

---

## System Architecture

```
                    HomeOS

         +------------------------+
         | React Native App       |
         | (Expo SDK 54)          |
         +------------+-----------+
                      | HTTPS
               TanStack Query
                      |
                      v
         +------------------------+
         | Express API            |
         | Node.js + TypeScript   |
         +------------+-----------+
                      | Prisma ORM
                      v
         +------------------------+
         | PostgreSQL Database    |
         +------------------------+

   Firebase         Cloudinary        Cron Jobs
        |                |                |
        v                v                v
  Push Notifs     File Storage     Scheduled Checks
```

---

## Tech Stack

### Mobile (React Native)

| Library | Purpose |
|---------|---------|
| Expo SDK 54 | Development platform |
| React Navigation | Screen navigation (bottom tabs + stack) |
| TanStack Query | Server state management & caching |
| Zustand | Client state (theme, preferences) |
| React Hook Form + Zod | Form validation |
| React Native Reanimated | Animations |
| expo-blur | Glassmorphism UI effects |
| expo-document-picker | File uploads |
| expo-notifications | Push notification handling |

### Backend (Express)

| Library | Purpose |
|---------|---------|
| Express | HTTP server |
| Prisma ORM | Database access |
| PostgreSQL | Database |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| Firebase Admin | Push notifications (FCM) |
| Cloudinary | File/image storage |
| multer + multer-storage-cloudinary | Upload middleware |

---

## Mobile Architecture

Feature-based architecture under `mobile/src/`:

```
src/
  components/        # Shared UI components (Button, Card, Input, Skeleton, etc.)
  features/
    auth/            # Login, Register, OTP, Password Reset
    dashboard/       # Home dashboard with stats, charts, quick actions
    expenses/        # Expense tracking and management
    bills/           # Bill management and payment tracking
    grocery/         # Shared grocery lists
    tasks/           # Task assignment and tracking
    documents/       # File/document storage
    analytics/       # Spending analytics and charts
    household/       # Household management and member invites
    profile/         # User profile and settings
    notifications/   # In-app notification center
    settings/        # App settings
    onboarding/      # First-time user onboarding
  navigation/        # AuthNavigator, MainNavigator (bottom tabs), RootNavigator
  providers/         # AppProviders (QueryClient, theme, etc.)
  services/          # API client (axios instance, interceptors)
  store/             # Zustand stores (theme)
  theme/             # Colors, typography, spacing constants
  types/             # TypeScript types and navigation types
```

### Navigation Structure

```
RootNavigator
  |
  +-- AuthNavigator (if not logged in)
  |     +-- Login
  |     +-- Register
  |     +-- ForgotPassword
  |     +-- VerifyOTP
  |     +-- ResetPassword
  |     +-- UpdateProfile (post-registration)
  |
  +-- MainNavigator (if logged in) - Bottom Tabs
        +-- Home (Dashboard)
        +-- Expenses
        +-- Grocery
        +-- Tasks
        +-- Profile
              +-- Bills (stack screen)
              +-- Documents (stack screen)
              +-- Analytics (stack screen)
              +-- Household (stack screen)
              +-- Settings (stack screen)
              +-- NotificationCenter (stack screen)
              +-- ChangePassword (stack screen)
```

---

## Backend Architecture

```
backend/src/
  config/            # env.ts, prisma.ts, cloudinary.ts, constants.ts
  controllers/       # Request handlers (thin - no business logic)
  middlewares/        # authenticate.ts, validate.ts, errorHandler.ts
  routes/            # Express route definitions
  services/          # Business logic layer
  repositories/      # Database query layer (Prisma calls)
  validators/        # Zod validation schemas
  utils/             # JWT, logger, errors, response helpers
  server.ts          # App entry point
```

### Request Flow

```
Client Request
  |
  v
Route (e.g., POST /expenses)
  |
  v
Authenticate Middleware (verify JWT, attach user)
  |
  v
Validate Middleware (Zod schema check)
  |
  v
Controller (parse request, call service)
  |
  v
Service (business logic, orchestration)
  |
  v
Repository (database queries via Prisma)
  |
  v
PostgreSQL
```

---

## Database Design

### Core Models

**User**
- id, name, email, password (hashed), avatar, phone, houseNo
- monthlyBudget (default: 5000), fcmToken
- resetToken, resetTokenExpiry (for password reset)

**Household**
- id, name, ownerId (FK -> User)
- One household per user (auto-created on registration)
- All data (expenses, bills, tasks, etc.) scoped to household

**HouseholdMember**
- id, householdId, userId, role (OWNER/ADMIN/MEMBER), joinedAt

**ExpenseCategory**
- id, householdId, name, icon, isDefault
- 10 default categories seeded on registration

**Expense**
- id, householdId, categoryId, amount, description, receipt, expenseDate
- paidById (who physically paid), createdById (who logged it)

**Bill**
- id, householdId, billType, amount, dueDate
- status (PENDING/PAID/OVERDUE), paidDate

**GroceryList** / **GroceryItem**
- Lists belong to household, items belong to list
- Items have: title, quantity, completed flag

**Task**
- id, householdId, assignedToId, title, description, dueDate
- status (TODO/IN_PROGRESS/DONE)

**Appliance**
- id, householdId, name, brand, purchaseDate, warrantyUntil, invoice

**Document**
- id, householdId, title, category, fileUrl, fileSize, mimeType, uploadedById

**Notification**
- id, householdId, userId (optional - null = household-wide)
- type (enum), title, body, data (JSON), read flag

**UserDevice**
- id, userId, fcmToken (unique), platform (ios/android)

**Invitation**
- id, householdId, email, role, token, invitedById, expiresAt

**NotificationPreference**
- userId, type, pushEnabled, inAppEnabled, emailEnabled, quietHours

---

## Feature Breakdown

### 1. Authentication & Onboarding

**Flow:**
1. User registers with name, email, password
2. Backend auto-creates household (`{name}'s Home`) and adds user as OWNER
3. 10 default expense categories are seeded
4. JWT access + refresh tokens issued
5. Profile update screen (phone, house number, avatar)
6. Onboarding screens shown on first launch

**Features:**
- Email/password registration and login
- JWT with refresh token rotation (7-day expiry)
- Forgot password via email OTP (6-digit, 10-min expiry)
- Profile update with Cloudinary avatar upload
- Monthly budget setting (used for dashboard calculations)

### 2. Dashboard (Home Screen)

**Data fetched (single API call):**
- Monthly spending total
- Budget used/remaining/progress
- Estimated income (spending x 1.25)
- Upcoming bills (next 7 days)
- Pending task count
- Recent expenses (last 5)
- Grocery list progress
- Spending by category (for pie chart)
- Pending tasks (last 5)

**Components:**
- StatCards: Income, Spent, Saved (animated gradient cards)
- BudgetCard: Circular progress ring showing budget usage
- PieChart: Category breakdown donut chart
- RecentExpenses: Last 5 expenses list
- UpcomingBills: Horizontal scroll of due bills
- PendingTasks: Tasks due soon
- QuickActions: Add Expense, Add Bill, Grocery, Tasks

### 3. Expenses

**Features:**
- List all expenses with category, amount, paid-by
- Add new expense (category, amount, description, date, paid-by)
- Delete expense
- Category filter
- Skeleton loaders while data loads
- Empty state when no expenses

**Data flow:** ExpensesScreen -> `expenses/api.ts` -> `GET /expenses` -> ExpenseService -> ExpenseRepository -> Prisma

### 4. Bills

**Features:**
- List all bills with type, amount, due date, status
- Add new bill
- Mark bill as paid
- Delete bill
- Status badges (PENDING=yellow, PAID=green, OVERDUE=red)
- Skeleton loaders

### 5. Grocery Lists

**Features:**
- Multiple grocery lists per household
- Add/rename/delete lists
- Add/edit/delete items within lists
- Toggle item completion (checkbox)
- Quantity tracking
- Progress indicator (X of Y completed)

### 6. Tasks

**Features:**
- Create tasks with title, description, due date
- Assign tasks to household members
- Status tracking (TODO -> IN_PROGRESS -> DONE)
- Overdue task highlighting
- Task completion triggers notification to assigner

### 7. Documents

**Features:**
- Upload files via document picker (images, PDFs, etc.)
- Files stored on Cloudinary
- Categorize documents (Warranty, Invoice, Insurance, etc.)
- View/download uploaded files
- File size and MIME type tracking

### 8. Analytics

**Features:**
- Category breakdown bar chart
- Spending trend area chart (last 7 days)
- Monthly spending statistics
- Category-wise spending amounts

### 9. Household Management

**Features:**
- View household members and roles
- Invite members by email (with role selection)
- Remove members
- Household name editing
- Owner/admin/member role system

### 10. Notifications

**In-app:**
- Notification center with paginated list
- Unread count badge
- Mark as read / mark all as read
- Deep linking to relevant screens via notification data

**Push (FCM):**
- Firebase Cloud Messaging integration
- Device token registration on login
- Silent when Firebase credentials not configured

---

## Notification System

### Notification Types

| Type | Trigger | Scope | Deep Link |
|------|---------|-------|-----------|
| `BILL_REMINDER` | Bill due within 3 days | Household | Bills screen |
| `BILL_OVERDUE` | Bill past due date | Household | Bills screen |
| `EXPENSE_SHARED` | Expense added by another member | Specific user | Expenses screen |
| `TASK_ASSIGNED` | New task created (assigned or unassigned) | User or Household | Tasks screen |
| `TASK_COMPLETED` | Assigned task marked DONE | Task assigner | Tasks screen |
| `GROCERY_UPDATED` | Grocery list modified | Household | Grocery screen |
| `MEMBER_JOINED` | New member accepts invitation | Household | Household screen |
| `BUDGET_ALERT` | Spending exceeds budget threshold | Household | Dashboard |
| `WARRANTY_EXPIRY` | Appliance warranty expiring within 30 days | Household | Settings |
| `MAINTENANCE_REMINDER` | Scheduled maintenance due | Household | Settings |
| `SUBSCRIPTION_RENEWAL` | Subscription about to renew | Household | Settings |
| `AI_INSIGHT` | AI-generated spending insight | User | Analytics |
| `DIGEST` | Daily/weekly spending summary | User | Dashboard |
| `SYSTEM` | System announcements | Household | N/A |

### Scheduled Checks (Notification Scheduler)

Runs periodically via cron/scheduler:

1. **checkUpcomingBills()**: Finds PENDING bills due within 7 days, sends tiered reminders (7-day, 3-day, 1-day). Also marks overdue bills and sends BILL_OVERDUE. Prevents duplicate notifications.
2. **checkBudgetAlerts()**: Compares each member's monthly spending vs their `monthlyBudget`. Sends BUDGET_ALERT when exceeded (per-member and household-wide). Prevents daily duplicates.
3. **checkWarrantyExpiry()**: Finds appliances with warranty expiring within 30 days, sends WARRANTY_EXPIRY. Prevents weekly duplicates.
4. **checkOverdueTasks()**: Finds non-DONE tasks past due date, sends TASK_ASSIGNED to assignee or household. Prevents duplicates every 2 days.

### Notification Delivery

```
notificationService.notifyHousehold() / notifyUser()
  |
  +-- Create notification in DB (in-app)
  |
  +-- Get device FCM tokens for target users
  |
  +-- Send FCM multicast (push notification)
  |
  +-- Clean up invalid tokens (auto-remove failed devices)
```

---

## Authentication Flow

```
Register:
  POST /auth/register
    -> Hash password (bcrypt, 12 rounds)
    -> Create user
    -> Auto-create household + OWNER membership
    -> Seed 10 default expense categories
    -> Issue JWT access + refresh tokens
    -> Return user + tokens

Login:
  POST /auth/login
    -> Verify email exists
    -> Compare password hash
    -> Issue JWT access + refresh tokens
    -> Return user + tokens

Token Refresh:
  POST /auth/refresh
    -> Verify refresh token in DB
    -> Check expiry
    -> Issue new access token

Logout:
  POST /auth/logout
    -> Delete refresh token from DB

Forgot Password:
  POST /auth/forgot-password
    -> Find user by email
    -> Generate 6-digit OTP
    -> Store OTP with 10-min expiry
    -> Send OTP via email

Reset Password:
  POST /auth/reset-password
    -> Verify OTP + expiry
    -> Hash new password
    -> Update password
    -> Delete all refresh tokens (force re-login)
```

---

## API Reference

### Authentication
```
POST   /api/auth/register        - Register new user
POST   /api/auth/login           - Login
POST   /api/auth/refresh         - Refresh access token
POST   /api/auth/logout          - Logout
GET    /api/auth/me              - Get current user profile
PATCH  /api/auth/profile         - Update profile
POST   /api/auth/forgot-password - Request password reset OTP
POST   /api/auth/verify-otp      - Verify OTP
POST   /api/auth/reset-password  - Reset password with OTP
POST   /api/auth/change-password - Change password (logged in)
POST   /api/auth/push-token      - Register FCM token
```

### Expenses
```
GET    /api/expenses             - List expenses (paginated, filterable)
POST   /api/expenses             - Create expense
PATCH  /api/expenses/:id         - Update expense
DELETE /api/expenses/:id         - Delete expense
```

### Bills
```
GET    /api/bills                - List bills
POST   /api/bills                - Create bill
PATCH  /api/bills/:id            - Update bill
DELETE /api/bills/:id            - Delete bill
PATCH  /api/bills/:id/pay        - Mark bill as paid
```

### Grocery
```
GET    /api/groceries            - List all grocery lists
POST   /api/groceries            - Create grocery list
PATCH  /api/groceries/:id        - Rename list
DELETE /api/groceries/:id        - Delete list
POST   /api/groceries/:id/items  - Add item to list
PATCH  /api/groceries/:id/items/:itemId  - Update item
DELETE /api/groceries/:id/items/:itemId  - Delete item
```

### Tasks
```
GET    /api/tasks                - List tasks (paginated)
POST   /api/tasks                - Create task
PATCH  /api/tasks/:id            - Update task
DELETE /api/tasks/:id            - Delete task
```

### Documents
```
GET    /api/documents            - List documents
POST   /api/documents            - Upload document (multipart/form-data)
DELETE /api/documents/:id        - Delete document
```

### Dashboard & Analytics
```
GET    /api/dashboard/summary    - Dashboard summary (all stats)
GET    /api/dashboard/analytics  - Detailed analytics
```

### Household
```
GET    /api/household            - Get household info
PATCH  /api/household            - Update household
POST   /api/household/invite     - Invite member by email
DELETE /api/household/member/:id - Remove member
```

### Notifications
```
GET    /api/notifications        - List notifications (paginated)
GET    /api/notifications/unread-count - Unread count
PATCH  /api/notifications/:id/read    - Mark as read
PATCH  /api/notifications/read-all    - Mark all as read
```

---

## State Management

### Zustand (Client State)
- Theme preference (light/dark/system)
- UI state (modals, sheets)
- User preferences
- **Never** store API data here

### TanStack Query (Server State)
- All API data (expenses, bills, tasks, etc.)
- Automatic caching and refetching
- Optimistic updates
- Loading/error states
- Pagination

---

## Deployment

### Development

```bash
# Mobile (Expo Go)
cd mobile
npm install
npx expo start

# Backend
cd backend
npm install
npx prisma migrate dev
npm run dev

# Database (local PostgreSQL)
createdb homeos
```

### Production Build Commands

#### Prerequisites
```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo account
eas login

# Initialize EAS (first time only)
cd mobile
eas build:configure
```

#### iOS Build
```bash
cd mobile

# Development build (for testing on physical device)
eas build --platform ios --profile development

# Preview build (internal testing)
eas build --platform ios --profile preview

# Production build (App Store)
eas build --platform ios --profile production

# Local build (requires Xcode, no Expo account needed)
npx expo run:ios
```

#### Android Build
```bash
cd mobile

# Development build (for testing on physical device)
eas build --platform android --profile development

# Preview build (APK for internal testing)
eas build --platform android --profile preview

# Production build (Play Store)
eas build --platform android --profile production

# Local build (requires Android SDK)
npx expo run:android
```

#### Both Platforms
```bash
cd mobile

# Build for both iOS and Android
eas build --platform all --profile production
```

### EAS Build Profiles

Create `mobile/eas.json`:
```json
{
  "cli": { "version": ">= 3.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "autoIncrement": true
    }
  }
}
```

### Backend Deployment
```bash
cd backend

# Run migrations
npx prisma migrate deploy

# Start server
npm start
```

### Production Stack
```
Mobile:     EAS Build (iOS/Android)
Backend:    Render
Database:   Supabase PostgreSQL
Storage:    Cloudinary (images, documents)
Push:       Firebase Cloud Messaging
```

---

## File Storage

**Cloudinary** handles all file uploads:

- **Avatars**: 300x300 auto-cropped, stored in `avatars/` folder
- **Documents**: Up to 20MB, stored in `documents/` folder
- **Receipts**: Future feature for expense receipts

Environment variables needed:
```
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
```

---

## Core Philosophy

HomeOS should never feel like a finance application.

It should feel like a **digital operating system for your home**, where every family member can collaborate, organize, and manage household life effortlessly.

The goal is to build a production-grade product with startup-level architecture, clean engineering practices, scalable code, and an exceptional user experience.
