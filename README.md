# Business Management Platform
> Portfolio project demonstrating full-stack development with real-world business logic.
Full-stack business management platform built for service-based professionals.

The application provides an admin area to manage clients, appointments, payments, and business overview data through a dashboard. It was designed as a modular portfolio project to showcase a realistic full-stack architecture with authentication, database relations, validation, filtering, and business rules.

## Features

- JWT authentication
- Admin dashboard with aggregated statistics
- Client CRM management
- Appointment management
- Payment tracking
- Search and filters across admin sections
- Backend validation with Zod
- Business rules for appointments
- Modular backend architecture
- Protected frontend routes

## Tech Stack

### Backend
- Node.js
- Express
- Prisma ORM
- PostgreSQL
- Zod
- JWT

### Frontend
- React
- TypeScript
- Tailwind CSS
- React Router

## Main Functional Areas

### Authentication
- Login with JWT
- Protected admin routes
- Persistent session on refresh

### Clients
- Create client
- Edit client
- Delete client
- Search clients
- Filter active/inactive clients

### Appointments
- Create appointment
- Edit appointment
- Delete appointment
- Search appointments
- Filter by status
- Prevent overlapping appointments for the same client
- Prevent creation of appointments in the past

### Payments
- Create payment
- Edit payment
- Delete payment
- Search payments
- Filter by status and payment method

### Dashboard
- Total clients
- Active clients
- Total appointments
- Appointments of the day
- Total payments
- Total revenue
- Recent clients
- Recent appointments
- Recent payments

## Project Structure

```bash
business-management-platform/
  client/
  server/
```

## Local setup
```bash
1. Clone repository

git clone <your-repo-url>
cd business-management-platform


2. Backend setup

cd server
npm install
Create .env file inside server/:

 
```env
PORT=5000
DATABASE_URL=your_database_url
JWT_SECRET=your_secret_key

3. Database setup

Run Prisma migrations:
npx prisma migrate dev
Seed demo data:
npx prisma db seed

4. Start backend

npm run dev

5. Frontend setup

cd ../client
npm install
npm run dev
```

## Demo Credentials
Email: admin@demo.com
Password: Admin123!

## Business Rules Implemented
- Appointment cannot be created in the past
- Appointment end time must be after start time
- Overlapping appointments for the same client are prevented
- Protected API routes require JWT
- Backend validation with Zod

## Future Improvements
- Customer self-booking portal
- Role-based permissions
- Toast notifications and modals
- Calendar view for appointments
- Reporting/export features

## Production-ready improvements

- Asynchronous email jobs with BullMQ and Redis
- Redis caching using cache-aside pattern
- Cache invalidation on create/update/delete operations
- Unit tests for appointment service and queue behavior
- Worker processor tests
- API route tests with Jest and Supertest


## Screenshots

### Login
![Login](./screenshots/login.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Clients
![Clients](./screenshots/clients.png)

### Appointments
![Appointments](./screenshots/appointments.png)

### Payments
![Payments](./screenshots/payments.png)

## Why I Built This

This project was built to simulate a real-world business management system and demonstrate full-stack development skills, including authentication, database design, API architecture, validation, and frontend state management.

