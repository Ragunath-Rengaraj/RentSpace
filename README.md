# RentSpace

RentSpace is a modern rental marketplace platform designed to simplify the process of listing and booking different types of spaces. The platform allows users to discover and reserve spaces such as temporary workspaces, sports facilities, and residential properties through a seamless and secure web experience.

---

## 🛠 Tech Stack

| Layer | Technology |
|------|------------|
| Backend Framework | ASP.NET Core (v10.0) |
| Frontend Framework | Angular |
| Programming Languages | C#, TypeScript |
| Database | MySQL |
| ORM | Entity Framework Core |
| Authentication | JWT (JSON Web Token) |
| Password Security | BCrypt |
| Object Mapping | AutoMapper |
| UI Components | Angular Material |
| Styling | Tailwind CSS, Vanilla CSS |
| State Management | RxJS, BehaviorSubjects |
| Architecture Pattern | Controller – Service – Repository |

---

## 🚀 Core Features

### 1. User Roles & Authentication
The platform supports multiple user roles with secure authentication.

- **Customer** – Browse available listings, book spaces, and manage booking history.
- **Vendor** – Add and manage listings, control availability, and confirm bookings.
- **Admin** – Manage users, approve listings, and monitor platform statistics.

Security is implemented using **JWT authentication** with **role-based access control (RBAC)**.

---

### 2. Listing Management

Listings are organized using a **category and subcategory structure** to support different types of spaces.

Key capabilities include:

- Property and sports facility listings
- Image upload and management
- Flexible pricing models

Supported pricing models:
- Hourly pricing (for sports and workspaces)
- Daily pricing
- Monthly pricing

---

### 3. Booking Engine

The booking system ensures smooth and reliable reservations.

Features include:

- Real-time **slot validation** to prevent double bookings
- Booking lifecycle management  
  `Pending → Confirmed → Completed / Cancelled`
- Live synchronization of booking status between customers and vendors

---

### 4. Admin & Vendor Dashboards

**Admin Dashboard**
- Platform statistics
- User management
- Listing moderation
- Revenue overview

**Vendor Dashboard**
- Manage property listings
- Track booking activity
- Monitor listing performance

---

## 📂 Project Structure

```
RentSpace/
│
├── RentSpace.Backend/         # ASP.NET Core API
│   ├── Controllers/           # API Endpoints (Auth, Listings, Bookings, Admin)
│   ├── Services/              # Business Logic
│   ├── Models/                # Database Entities & DTOs
│   ├── Data/                  # DbContext & Data Seeder
│   └── Program.cs             # Application configuration
│
└── RentSpace.Frontend/        # Angular Application
    ├── src/app/
    │   ├── core/              # Guards, Services, Interceptors, Models
    │   ├── features/          # Feature modules (Auth, Spaces, Admin, Vendor)
    │   ├── shared/            # Reusable components and pipes
    │   └── app.routes.ts      # Client-side routing
```

---

## 💎 Current State

The project has undergone a major refactoring to improve code quality and maintainability.

Improvements include:

- **Clean Naming** – Context-based variable and function names
- **Modular Code** – Large functions split into reusable helpers
- **Improved Documentation** – Clear comments and structured explanations
- **Scalable Queries** – Optimized LINQ queries and service-layer abstractions

The codebase now follows **clean development practices**, making it easier to maintain, extend, and scale.
