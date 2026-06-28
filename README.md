# 🏠 HomeOS

> A startup-grade household operating system for modern families.

## Structure

```
Home OS/
├── mobile/       # React Native app (TypeScript)
├── backend/      # Node.js + Express + Prisma API
└── docs/         # Architecture & documentation
```

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native, TypeScript, TanStack Query, Zustand |
| Backend | Node.js, Express, Prisma ORM, PostgreSQL |
| Auth | JWT, Refresh Tokens |
| Notifications | Firebase Cloud Messaging |
| Storage | Supabase Storage |
| Deployment | Render (API), Supabase (DB), GitHub Actions |

## Getting Started

```bash
# Backend
cd backend && npm install && npm run dev

# Mobile
cd mobile && npm install && npx expo start
```
