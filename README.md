# Event Ticket Booking System

A full-stack event ticket booking application that allows users to discover events, reserve tickets, view their booking history and cancel reservations. Administrators can create, update and delete events and manage ticket availability.

The application follows a test-first development approach, with business rules enforced in the backend and database rather than relying solely on frontend validation.

## Features

### User

- Register and log in using JWT authentication.
- Browse available events.
- Search by event name, venue, category, date range and price range.
- Book tickets based on seat availability.
- View personal booking history.
- Cancel confirmed bookings before an event starts.

### Administrator

- Create events with unique event codes.
- Update existing event information.
- Delete events without booking history.
- Add seats to existing events.
- View event information and current ticket availability.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Build tool | Vite |
| Backend | Node.js, TypeScript, Express |
| Database | SQLite, better-sqlite3 |
| Authentication | JWT |
| Password hashing | Node.js scrypt |
| Testing | Vitest, Supertest |
| Version control | Git |

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── scripts/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   ├── tests/
│   └── package.json
├── .githooks/
│   └── commit-msg
└── README.md
```

## Local Setup

### Prerequisites

- Node.js 22 or later
- npm
- Git

SQLite is included through the backend's database dependency. A separate database server is not required.

### Backend Setup

From the project root:

```bash
cd backend
npm install
cp .env.example .env
```

Generate a random JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Configure `.env` with the following environment variables:

- `PORT`: 3000
- `DATABASE_PATH`: ./database.sqlite
- `JWT_SECRET`: The randomly generated secret

The SQLite database and its tables are initialized automatically when the application starts.

Run the backend tests and build:

```bash
npm test
npm run build
```

Start the development server:

```bash
npm run dev
```

The backend runs at http://localhost:3000.

The `/health` endpoint can be used to verify that the server is running.

### Create an Administrator

Public registration always creates regular user accounts. Administrator accounts must be provisioned locally.

From the backend directory, using macOS Zsh:

```bash
read -s "ADMIN_PASSWORD?Enter admin password: "
echo
export ADMIN_PASSWORD
npm run admin:create
unset ADMIN_PASSWORD
```

Enter the administrator's name and email when prompted.

The administrator can then log in through the same login page as regular users.

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm test
npm run build
npm run dev
```

Open http://localhost:5173 in your browser.

Vite forwards requests beginning with `/api` to the backend running on port 3000.

### Using the Application

1. Register a regular user account.
2. Log in with the locally created administrator account.
3. Create an event with a future start date and available seats.
4. Log out and log in as the regular user.
5. Search for the event and book tickets.
6. Open My Bookings to view or cancel the reservation.
7. Log in as the administrator to manage events or add seats.

## API Reference

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| GET | `/api/events/:id` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/events/:id/book` | Authenticated |
| GET | `/api/bookings/me` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

Protected endpoints require an Authorization header containing a Bearer JWT.

### Event Search

The search endpoint supports the following optional query parameters:

- `name`
- `venue`
- `category`
- `dateFrom`
- `dateTo`
- `minPrice`
- `maxPrice`

Multiple filters can be combined. Date and price ranges are inclusive.

### Booking Request

```json
{
  "tickets": 3
}
```

The server determines the booking owner from the JWT and calculates the total price using the current event price.

### Add Seats Request

```json
{
  "seats": 20
}
```

Only administrators can add seats.

### Monetary Values

API price values are expressed in integer paise. For example, a ticket costing ₹500 is represented as `50000`.

The frontend converts these amounts into rupees for display.

## Business Rules

- Event codes must be unique during both creation and update.
- Ticket quantities must be positive whole numbers.
- Users cannot book more tickets than are available.
- Events that have already started cannot be booked.
- Invalid booking requests must not change seat availability.
- Each booking stores the user, event, quantity, total price, booking datetime and status.
- Only the booking owner can cancel a reservation.
- Cancellation is allowed only before the event starts.
- A booking cannot be cancelled twice.
- Successful cancellation restores the reserved tickets to available seats.
- Only administrators can create, update or delete events and add seats.
- Users can access only their own booking history.

## Design Decisions

### Layered Backend Architecture

The backend is divided into routes, services and repositories.

Routes handle HTTP requests and responses. Services enforce business rules. Repositories handle database operations using parameterized SQL queries.

Separating these responsibilities makes the application easier to understand, test and maintain.

### SQLite

SQLite was selected because it is lightweight and does not require a separate database server. It supports transactions, foreign keys and uniqueness constraints, which are important for ticket inventory management.

### Transactional Booking and Cancellation

Booking creation deducts seats and inserts a booking record within the same database transaction.

Cancellation changes the booking status and restores seats within a single transaction.

Immediate transactions serialize competing SQLite writers. Conditional database updates provide additional protection against overselling and repeated cancellation.

If an operation fails, the transaction rolls back rather than leaving the database in an inconsistent state.

### Price Snapshots

Each booking stores its total price at booking time. Updating an event's price does not change the cost recorded for previous bookings.

Integer monetary values are used to avoid common floating-point rounding problems.

### Authentication and Authorization

Passwords are hashed using scrypt with a unique random salt.

JWT authentication verifies token signatures, expiration and account information. Role-based authorization restricts administrative operations.

The frontend uses session storage to retain authentication during the browser-tab session. Frontend route guards are used for navigation, while the backend is responsible for enforcing permissions.

### Event Deletion

Events with booking history cannot be deleted. This prevents orphaned bookings and preserves historical records.

### Event Updates and Seat Management

Event updates use the PUT endpoint required by the project brief. The implementation supports updating selected event fields.

Available seats are excluded from general event updates. Seat additions are handled through a dedicated administrator-only endpoint.

### Date Handling

The backend stores timestamps as ISO 8601 UTC strings. The frontend displays dates in the user's local timezone and converts local date search boundaries into UTC before sending requests.

## Testing

The backend test suite covers:

- Event creation, retrieval, update and deletion.
- Duplicate event codes.
- Search filters and invalid search ranges.
- Administrator-only operations.
- Registration, password hashing and login.
- JWT authentication and role validation.
- Ticket quantity and availability validation.
- Booking-time price preservation.
- Booking cancellation, ownership and time restrictions.
- User-specific booking history.
- Database constraints and transaction rollback.
- Overlapping booking and cancellation HTTP requests.

Run backend tests:

```bash
cd backend
npm test
```

Run backend coverage:

```bash
npm run test:coverage
```

The frontend unit tests cover ticket quantity validation, price conversions, total calculations and date range boundaries.

Run frontend tests:

```bash
cd frontend
npm test
```

Manual frontend acceptance checks include registration, login, searching, booking, cancellation, administrator access and event management.

## Git Commit Convention

Every commit must include the following exact AI co-author trailer:

```text
Co-authored-by: ChatGPT <noreply@openai.com>
```

Enable the repository's commit message hook from the project root:

```bash
chmod +x .githooks/commit-msg
git config core.hooksPath .githooks
```

Example commit:

```bash
git commit \
-m "feat: implement ticket booking validation" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

The hook checks for the required trailer before accepting a local commit.

## Screenshots

| Event catalogue | Booking dialog |
| --- | --- |
| ![Event catalogue](docs/screenshots/events.png) | ![Booking dialog](docs/screenshots/booking.png) |
| **My bookings** | **Admin dashboard** |
| ![My bookings](docs/screenshots/my-bookings.png) | ![Admin dashboard](docs/screenshots/admin.png) |

[Mobile sign-in](docs/screenshots/mobile.png)

## My AI Usage

ChatGPT generated the initial test plan, tests, implementation and documentation. The four numbered prompts cover the domain and business rules, backend and booking logic, frontend, and correction of the event API. The [original shared ChatGPT conversation](https://chatgpt.com/share/6b1bbb3e-c5e8-83ee-964c-ba49664ca6a1?ogimg=plain) is the source; `prompts/chatgpt-session-full.md` contains the supplied Markdown copy, kept unchanged in this repository.

Instinct, a separate AI assistant, assembled the supplied source files, ran the tests and builds, checked the UI in Chrome, and added two contract tests and the resulting API fixes. [fixes.md](fixes.md) records those changes. The ChatGPT conversation is the record of the ChatGPT work, not of this separate assembly and verification. A complete Instinct transcript is not included. Both assistants are credited in the commits. This does not claim that the candidate independently authored or tested the code.

The generated app and its tests initially agreed with each other but missed two booking routes from the brief and returned past events in the upcoming catalogue. Comparing the application with the original requirements and adding failing tests caught those gaps.

## Known Limitations

- Authentication uses short-lived access tokens without a refresh-token mechanism.
- Session storage is accessible to frontend JavaScript.
- Production authentication rate limiting is not implemented.
- Database schema initialization is used instead of versioned migrations.
- Automated browser end-to-end tests are not included.
- The application reserves tickets but does not integrate an online payment gateway.
- The Vite proxy is intended for local development. Production deployment requires appropriate API routing and HTTPS configuration.
- Multi-process concurrency testing requires additional verification.

## Verification

Both builds passed, along with 211 backend tests and 20 frontend tests. See the [local test report](docs/test-report.md) for coverage, browser checks and reproduction steps. CI configuration is included; remote CI and deployment have not been verified.
