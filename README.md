 EventHive – Event & Ticket Booking Platform

**EventHive** is a full-stack backend API for managing community events and ticket bookings. It allows users to register as attendees or organizers, explore events, manage their own events, book tickets, and cancel reservations.

The platform provides secure JWT-based authentication, role-based access control (RBAC), automatic seat inventory management, and booking price calculation.

Live Project
Live API: https://event-hive-ruby.vercel.app
GitHub Repository:https://github.com/junaiedshakil/EventHive.git


Key Features

User registration and login with JWT authentication.
Secure password hashing using bcrypt.
Role-based authorization for attendees and organizers.
Create, update, retrieve, and delete events.
Browse and search events by title or description.
Book event tickets with automatic price calculation.
Automatic available-seat management.
View personal booking history.
Cancel bookings and restore available seats.
Prevent organizers from booking their own events.
Prevent deletion of events with confirmed bookings.
Centralized error handling and input validation.
Parameterized SQL queries to prevent SQL injection.

Technologies Used



Node.js,JavaScript runtime,TypeScript,Type-safe development,Express.js 5, Backend framework,PostgreSQL,Relational database 
pg (node-postgres),Database connection, bcrypt, Password hashing, jsonwebtoken, JWT authentication,Zod, Input validation (if implemented),
Vercel,Backend deployment,NeonDB,PostgreSQL hosting (if used) 

 User Roles & Permissions

1. Attendee
Register and log in.
- Browse and search available events.
- Book tickets for events.
- View personal booking history.
- Cancel their own bookings.

 2. Organizer
- Register and log in.
- Browse and search events.
- Create new events.
- Update their own events.
- Delete their own events when no confirmed bookings exist.
- View personal booking history.
- Book tickets for other organizers' events, but not their own.



 Installation & Setup
 Prerequisites

Make sure you have installed:

- Node.js (22.x or 24.x)
- npm
- PostgreSQL database
- Git

1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Navigate to the project directory

```bash
cd EventHive
```

 3. Install dependencies

```bash
npm install
```

4. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

 5. Run the development server

```bash
npm run dev
```

6. Build the project

```bash
npm run build
```

7. Start the production server

```bash
npm start
```
 Authentication

EventHive uses JSON Web Tokens (JWT) for authentication.

After successful login, the server generates a token containing:

```json
{
  "id": 1,
  "role": "organizer"
}
```

For protected endpoints, include the JWT in the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also supports sending the token without the `Bearer` prefix.

## 🌐 API Documentation

Base URL:

```text
https://event-hive-ruby.vercel.app/api/v1
```

 Authentication APIs


 POST  `/auth/signup`  Public  Register a new user 
 POST  `/auth/login`  Public  Log in to an account 

 Event APIs


POST - `/events` -Organizer - Create an event 
GET - `/events` - Public - Retrieve all events 
GET - `/events/:id` - Public - Retrieve a single event 
PATCH - `/events/:id` - Event owner - Update an event 
 DELETE - `/events/:id` - Event owner  Delete an event 

Booking APIs


POST  -`/bookings` - Authenticated -Book event tickets 
GET - `/bookings` - Authenticated - Retrieve personal bookings 
PATCH - `/bookings/:id/cancel` - Booking owner - Cancel a booking 

API Request Examples

1. User Registration

POST `/auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

2. User Login

POST `/auth/login`

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

3. Create Event

POST `/events`

Requires organizer authentication.

```json
{
  "title": "Full Stack Developer Meetup",
  "description": "A meetup for modern web developers.",
  "category": "tech",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Daffodil International University",
  "total_seats": 50,
  "price": 1500
}
```

4. Search Events

GET `/events?search=JavaScript`

Search events using partial, case-insensitive matching.

 5. Update Event

**PATCH** `/events/:id`

```json
{
  "title": "Full Stack Developer Masterclass",
  "total_seats": 60
}
```

### 6. Book Tickets

**POST** `/bookings`

Requires attendee or organizer authentication.

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

### 7. Cancel Booking



Requires authentication from the booking owner.

No request body is required.

Database Design

EventHive uses three main PostgreSQL tables.

### Users

Stores user account information and roles.

id
  name
  email
  password
 role
  created_at
  updated_at

 Events

Stores event information and ticket inventory.

id
title
description
category
date
location
total_seats
available_seats
price
organizer_id
created_at
updated_at

Bookings

Stores ticket reservation information.

id
event_id
attendee_id
tickets_booked
total_price
status
created_at
updated_at

Security & Business Logic

Passwords are hashed using bcrypt before storing them.
JWT middleware verifies protected requests.
Role-based middleware restricts unauthorized actions.
Parameterized SQL queries protect against SQL injection.
Event ownership is checked before updating or deleting events.
Available seats are automatically reduced after successful bookings.
Cancelled bookings restore the reserved seats.
Events cannot be deleted while confirmed bookings exist.
Organizers cannot book their own events.

HTTP Status Codes


200 -Request successful 
201 - Resource created successfully 
400 - Invalid request or business rule violation 
401 - Unauthorized 
403 - Forbidden 
404 - Resource not found 
409 - Conflict 
500 - Internal server error 

 PI Testing

All API endpoints can be tested using **Postman**.

Recommended testing workflow:

1. Register an organizer account.
2. Register an attendee account.
3. Log in with both accounts.
4. Create an event using the organizer token.
5. Retrieve and search events.
6. Retrieve a single event.
7. Update the event.
8. Book tickets using the attendee token.
9. Retrieve booking history.
10. Cancel the booking.
11. Delete the event after cancelling its bookings.

Test both successful requests and error scenarios, including invalid tokens, insufficient seats, unauthorized access, and duplicate cancellations.
 Deployment

The backend API is deployed using Vercel.
Deployment Platform: Vercel
Database: PostgreSQL
Live API: https://event-hive-ruby.vercel.app

Developer

MD. Junaied Hasan Shakil Kazi

Software Engineering Student  
Daffodil International University

 GitHub: [junaiedshakil](https://github.com/junaiedshakil)
LinkedIn: [Junaied Hasan](https://linkedin.com/in/junaied-hasan-1526b92a2)

 Project Objective

The primary goal of EventHive is to develop a scalable and secure backend application that demonstrates practical knowledge of REST API development, authentication, authorization, relational database management, SQL queries, and real-world booking management.



**EventHive – Discover Events. Book Tickets. Be Part of Something.** 
