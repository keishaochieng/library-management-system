# Library Management System

NestJS + Prisma + PostgreSQL backend and a React (Vite) client for a library book catalog.

## Setup

```bash
cd api
npm install
cp .env.example .env      # then put your real DATABASE_URL in .env
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

Client (in a second terminal):

```bash
cd client
npm install
npm run dev               # needs client/.env with VITE_API_URL=http://localhost:3000
```

## Required Files (for reviewers)

| Requirement | File |
|---|---|
| Prisma schema (Role enum, User, Genre, Book, Review) | [api/prisma/schema.prisma](api/prisma/schema.prisma) |
| Seed script (4 genres, 16 books) | [api/prisma/seed.ts](api/prisma/seed.ts) |
| Prisma service (extends PrismaClient, OnModuleInit, `$connect()`) | [api/src/prisma/prisma.service.ts](api/src/prisma/prisma.service.ts) |
| Env placeholder | [api/.env.example](api/.env.example) |
| Migration | [api/prisma/migrations/20261102033111_init/migration.sql](api/prisma/migrations/20261102033111_init/migration.sql) |

This repo’s data layer lives in api/: see api/prisma/schema.prisma, api/prisma/seed.ts, api/src/prisma/prisma.service.ts and api/.env.example.

> Copies of the four key files also sit at the repo root for easy viewing. The working originals are in `api/` at the paths above.

## Required Files: Book API, Auth & Authorization

| Requirement | File |
|---|---|
| Genre CRUD (controller, service, module) | [api/src/genres/genres.controller.ts](api/src/genres/genres.controller.ts), [genres.service.ts](api/src/genres/genres.service.ts), [genres.module.ts](api/src/genres/genres.module.ts) |
| Book DTO validation | [api/src/books/dto/create-book.dto.ts](api/src/books/dto/create-book.dto.ts) |
| Books controller (query filters, guarded routes) | [api/src/books/books.controller.ts](api/src/books/books.controller.ts) |
| Books service (where clause, skip/take) | [api/src/books/books.service.ts](api/src/books/books.service.ts) |
| Register and login, bcrypt | [api/src/auth/auth.controller.ts](api/src/auth/auth.controller.ts), [auth.service.ts](api/src/auth/auth.service.ts), [auth.module.ts](api/src/auth/auth.module.ts) |
| JWT strategy and guard | [api/src/auth/jwt.strategy.ts](api/src/auth/jwt.strategy.ts), [jwt-auth.guard.ts](api/src/auth/jwt-auth.guard.ts) |
| Roles decorator and RolesGuard | [api/src/auth/roles.decorator.ts](api/src/auth/roles.decorator.ts), [roles.guard.ts](api/src/auth/roles.guard.ts) |
| Global ValidationPipe and CORS | [api/src/main.ts](api/src/main.ts) |
| Postman collection | [docs/postman_collection.json](docs/postman_collection.json) |
| Stretch: GET /users/profile | [api/src/users/users.controller.ts](api/src/users/users.controller.ts) |

## Required Files: Library Catalog & Search (React client)

| Requirement | File |
|---|---|
| BrowserRouter wrapping App | [client/src/main.jsx](client/src/main.jsx) |
| Routes for / and /books/:id | [client/src/App.jsx](client/src/App.jsx) |
| Home page (filter state, genre filter) | [client/src/pages/HomePage.jsx](client/src/pages/HomePage.jsx) |
| Book grid (fetch, loading, error, empty states) | [client/src/components/BookGrid.jsx](client/src/components/BookGrid.jsx) |
| Book card | [client/src/components/BookCard.jsx](client/src/components/BookCard.jsx) |
| Debounced search bar | [client/src/components/SearchBar.jsx](client/src/components/SearchBar.jsx) |
| Book detail page | [client/src/pages/BookDetail.jsx](client/src/pages/BookDetail.jsx) |
| VITE_API_URL | [client/.env](client/.env) |
| Stretch: sort control and skeleton loading | [client/src/pages/HomePage.jsx](client/src/pages/HomePage.jsx), [client/src/components/BookGrid.jsx](client/src/components/BookGrid.jsx) |

## Reading List, Auth Flow & Space Booking Form (Week 4)

| File | What it contains |
|------|------------------|
| [`client/src/context/ReadingListContext.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/context/ReadingListContext.jsx) | A reducer handling ADD_BOOK / REMOVE_BOOK / CLEAR_LIST, saved to and restored from localStorage |
| [`client/src/App.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/App.jsx) | Wraps its routes in `<ReadingListProvider>` |
| [`client/src/pages/LoginPage.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/pages/LoginPage.jsx) | Controlled form posting to `/auth/login`, stores the returned JWT in localStorage |
| [`client/src/pages/RegisterPage.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/pages/RegisterPage.jsx) | Controlled form posting to `/auth/register` |
| [`client/src/components/ProtectedRoute.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/components/ProtectedRoute.jsx) | Redirects to `/login` when there is no token, otherwise renders its children |
| [`client/src/pages/SpaceBookingPage.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/pages/SpaceBookingPage.jsx) | Controlled form with a space dropdown and date / start time / end time inputs |
| [`client/src/components/Navbar.jsx`](https://github.com/keishaochieng/library-management-system/blob/main/client/src/components/Navbar.jsx) | Shows the current reading list count from ReadingListContext |

## Borrow Tracking, Space Booking & Admin Routes (Week 5)

| File | What it contains |
|------|------------------|
| [`api/prisma/schema.prisma`](https://github.com/keishaochieng/library-management-system/blob/main/api/prisma/schema.prisma) | BorrowStatus and BookingStatus enums, BorrowRequest, Space and Booking models |
| [`api/src/borrow-requests/borrow-requests.controller.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/borrow-requests/borrow-requests.controller.ts) | POST creates requests, librarian-only PATCH and GET |
| [`api/src/borrow-requests/borrow-requests.service.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/borrow-requests/borrow-requests.service.ts) | Status changes and fineAmount on late returns |
| [`api/src/borrow-requests/borrow-requests.module.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/borrow-requests/borrow-requests.module.ts) | Module |
| [`api/src/borrow-requests/dto/create-borrow-request.dto.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/borrow-requests/dto/create-borrow-request.dto.ts) | Validates the list of book ids |
| [`api/src/borrow-requests/fine-calculator.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/borrow-requests/fine-calculator.ts) | Pure `calculateFine(dueDate, returnDate, ratePerDay)` |
| [`api/src/borrow-requests/fine-calculator.spec.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/borrow-requests/fine-calculator.spec.ts) | Tests for an on-time and a late return |
| [`api/src/bookings/bookings.controller.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/bookings/bookings.controller.ts) | POST /bookings, librarian-only GET /bookings |
| [`api/src/bookings/bookings.service.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/bookings/bookings.service.ts) | Conflict check with Prisma findFirst, ConflictException on overlap |
| [`api/src/bookings/bookings.module.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/bookings/bookings.module.ts) | Module |
| [`api/src/bookings/dto/create-booking.dto.ts`](https://github.com/keishaochieng/library-management-system/blob/main/api/src/bookings/dto/create-booking.dto.ts) | Validates spaceId, startTime, endTime |

## Schema Decisions

- **`Book` references `Genre` instead of embedding it.** One source of truth (rename a genre once), referential integrity (`Book.genreId` is a foreign key), and fast "all books in a genre" lookups on an indexed column.
- `Role` is an enum (`PATRON`, `LIBRARIAN`), so invalid roles are impossible.
- `@@unique([title, author])` prevents duplicate catalog entries and keeps the seed script idempotent.
- `@@unique([bookId, userId])` on `Review` allows one review per user per book, and `onDelete: Cascade` removes reviews with their book or user.

## Prisma vs. a document database

In MongoDB I would have been tempted to embed the genre inside each book with no upfront schema. In Prisma I had to declare the structure and relationships first and let the database enforce them. That felt stricter at the start, but made data consistency much easier to reason about.
