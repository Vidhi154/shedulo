
# SlotSync



SlotSync is a full-stack resource booking and management platform that allows users to browse resources, check availability, and book time slots, while administrators can manage resources, approve or reject bookings, and monitor platform activity. It is designed for organizations, colleges, offices, and institutions that need a centralized system to manage shared resources and prevent scheduling conflicts.
## Badges

Add badges from somewhere like: [shields.io](https://shields.io/)

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](https://choosealicense.com/licenses/mit/)
[![GPLv3 License](https://img.shields.io/badge/License-GPL%20v3-yellow.svg)](https://opensource.org/licenses/)
[![AGPL License](https://img.shields.io/badge/license-AGPL-blue.svg)](http://www.gnu.org/licenses/agpl-3.0)


## Demo

Insert gif or link to demo

## Screenshots

### Login Page
![SlotSync Login](frontend/src/assets/Screenshot%202026-12-06%20140521.png)

### User Dashboard
![User Dashboard](frontend/src/assets/Screenshot%202026-12-06%20140536.png)

![User Dashboard Details](frontend/src/assets/Screenshot%202026-12-06%20140547.png)

### Resources Page

![Resources Page](frontend/src/assets/resources.png)

### Booking Management

![Booking Management](frontend/src/assets/Screenshot%202026-12-06%20140603.png)

### Admin Dashboard

![Admin Dashboard](frontend/src/assets/Screenshot%202026-12-06%20140631.png)

## Tech Stack

### Frontend (Client)
- React 19
- Vite
- Tailwind CSS 4
- React Router
- Axios
- FullCalendar
- Lucide React

### Backend (Server)
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt.js
- Helmet
- Express Validator

### Database
- MongoDB Atlas

### Deployment
- **Frontend:** Vercel
- **Backend:** Render

### Development Tools
- Git & GitHub
- VS Code
- npm
## Color Reference

SlotSync uses a modern dark interface with subtle rose accents to create a clean, consistent user experience.

| Color | Hex |
|---|---|
| Primary Background | `#09090B` |
| Secondary Background | `#18181B` |
| Card Background | `#27272A` |
| Primary Accent (Rose) | `#F43F5E` |
| Accent Hover | `#E11D48` |
| Primary Text | `#FAFAFA` |
| Secondary Text | `#A1A1AA` |
| Border | `#3F3F46` |
| Success | `#22C55E` |
| Error | `#EF4444` |
## Installation

Follow these steps to set up SlotSync locally.

### Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/)
- [MongoDB Atlas](https://www.mongodb.com/atlas) account or a local MongoDB instance
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd SlotSync
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory and configure the required environment variables. Refer to the [Environment Variables](#environment-variables) section.

### 3. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory and configure `VITE_API_URL` as described in the Environment Variables section.

### 4. Start the Backend

From the `backend` directory, run:

```bash
npm run dev
```

The backend will start on:

```text
http://localhost:5000
```

### 5. Start the Frontend

From the `frontend` directory, run:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

You can now use SlotSync locally!
## Environment Variables

To run SlotSync locally, create a `.env` file in the `backend` directory and add the following environment variables:

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Production Environment Variables

Configure the following variables in your hosting platforms:

**Render (Backend)**
- `MONGO_URI`
- `JWT_SECRET`
- `NODE_ENV=production`
- `CLIENT_URL=https://shedulo-omega.vercel.app`

**Vercel (Frontend)**
- `VITE_API_URL=https://slotsync-backend-7oyi.onrender.com/api/v1`

**Important:**
- Replace placeholder values with your own credentials.
- Never commit `.env` files or expose secrets publicly.
- Keep `.env` files in `.gitignore`.
- Use strong, unique values for `JWT_SECRET`.## Usage/Examples

### 1. Access the Application

Visit the live application:

[SlotSync – Live Demo](https://shedulo-omega.vercel.app/)

### 2. User Workflow

1. Register a new account or log in.
2. Explore the available resources.
3. Select a resource and choose a suitable date and time.
4. Submit a booking request with its purpose.
5. Visit **My Bookings** to track your booking status.

### 3. Admin Workflow

1. Log in using an administrator account.
2. Access the admin dashboard.
3. Manage available resources.
4. Review user booking requests.
5. Update booking statuses.

### 4. Run Locally

Start the backend and frontend in separate terminals:

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
## API Reference

The SlotSync REST API is built using **Node.js and Express.js**. It provides endpoints for authentication, resource management, booking operations, dashboard analytics, and notifications.

### Base URLs

| Environment | Base URL |
|---|---|
| Local Development | `http://localhost:5000/api/v1` |
| Production | `https://slotsync-backend-7oyi.onrender.com/api/v1` |

All endpoints listed below are relative to the API base URL.

### Authentication

SlotSync uses **JWT-based authentication** with HTTP-only cookies to manage authenticated sessions.

- Users must authenticate before accessing protected endpoints.
- Passwords are securely hashed using bcrypt.
- Role-based access control distinguishes between regular users and administrators.
- Administrator-only endpoints require the `admin` role.
- Authentication cookies are configured for secure cross-origin requests in production.

### Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Create a new booking request | User, Admin |
| GET | `/bookings` | Retrieve bookings based on user role | User, Admin |
| GET | `/bookings/:id` | Retrieve booking details by ID | Owner, Admin |
| PATCH | `/bookings/:id/cancel` | Cancel an existing booking | Owner, Admin |
| PATCH | `/bookings/:id/status` | Approve or reject a booking request | Admin |

**Booking functionality includes:**
- Booking creation with resource, date, time, and purpose.
- Booking status management: Pending, Confirmed, Rejected, and Cancelled.
- Prevention of overlapping bookings.
- Ownership-based access control.
- Transaction-based booking creation to help prevent concurrent booking conflicts.

### Resource APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/resources` | Retrieve resources | User, Admin |
| GET | `/resources/:id` | Retrieve resource details by ID | User, Admin |
| POST | `/resources` | Create a new resource | Admin |
| PATCH | `/resources/:id` | Update resource details | Admin |
| DELETE | `/resources/:id` | Delete a resource | Admin |

Administrators can manage resources, including their details and operational status. Users can browse resources and use them to create booking requests.

### Dashboard API

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/dashboard/stats` | Retrieve dashboard statistics and recent booking information | User, Admin |

### Notification APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/notifications` | Retrieve user notifications | Authenticated |
| PATCH | `/notifications/:id/read` | Mark a specific notification as read | Owner |
| PATCH | `/notifications/read-all` | Mark all user notifications as read | Authenticated |
| DELETE | `/notifications/:id` | Delete a specific notification | Owner |
| DELETE | `/notifications/delete-all` | Delete all user notifications | Authenticated |

### Example: Create a Booking

**Request**

```http
POST /api/v1/bookings
Content-Type: application/json
```

**Request Body**

```json
{
  "resource": "RESOURCE_ID",
  "startTime": "2026-12-10T10:00:00.000Z",
  "endTime": "2026-12-10T11:00:00.000Z",
  "purpose": "Project discussion"
}
```

**Success Response**

```json
{
  "message": "Booking request created successfully",
  "booking": {}
}
```

### Common HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request completed successfully |
| 201 | Resource or booking created successfully |
| 400 | Invalid request or validation error |
| 401 | Authentication required or invalid session |
| 403 | Access denied due to insufficient permissions |
| 404 | Requested resource or booking not found |
| 409 | Booking time conflict |
| 429 | Too many requests; rate limit exceeded |
| 500 | Internal server error |

### Access Control

- **Public:** Endpoints that do not require authentication.
- **Authenticated:** Endpoints accessible to logged-in users.
- **User:** Regular authenticated users.
- **Admin:** Users with administrator privileges.
- **Owner:** The user who owns the specific booking or notification.

**Note:** Protected endpoints require a valid authentication cookie. Administrator-only operations additionally require the administrator role.
## Deployment

SlotSync is deployed using **Vercel**, **Render**, and **MongoDB Atlas**.

### Live Links

- **Frontend:** [SlotSync Live Application](https://shedulo-omega.vercel.app/)
- **Backend:** [SlotSync Backend](https://slotsync-backend-7oyi.onrender.com/)

### Deployment Setup

**1. Database – MongoDB Atlas**
- Create a MongoDB Atlas cluster.
- Configure database access and network access.
- Add the MongoDB connection string as `MONGO_URI` in the backend environment variables.

**2. Backend – Render**
- Connect your GitHub repository to Render.
- Set the root directory to `backend`.
- Build command: `npm install`
- Start command: `npm start`
- Configure the required environment variables:
  - `MONGO_URI`
  - `JWT_SECRET`
  - `NODE_ENV=production`
  - `CLIENT_URL=https://shedulo-omega.vercel.app`

**3. Frontend – Vercel**
- Import your GitHub repository into Vercel.
- Set the root directory to `frontend`.
- Build command: `npm run build`
- Output directory: `dist`
- Configure the environment variable:
  - `VITE_API_URL=https://slotsync-backend-7oyi.onrender.com/api/v1`

After configuring the environment variables, redeploy the respective services.
## Documentation

Explore the project documentation for setup instructions, architecture, features, API endpoints, and deployment details.

- [Project Documentation](#table-of-contents)
- [API Reference](#api-reference)
- [Deployment Guide](#deployment)
### FAQ

#### 1. What is SlotSync?

SlotSync is a full-stack resource booking and management platform that allows users to explore resources, submit booking requests, and track their booking status.

#### 2. Who can use SlotSync?

SlotSync supports two roles: **User** and **Admin**. Users can browse resources and manage their bookings, while administrators can manage resources and oversee booking requests.

#### 3. How does the booking process work?

Users select an available resource, choose a date and time, provide a booking purpose, and submit a request. The request can then be reviewed by an administrator.

#### 4. Can users book the same resource at overlapping times?

SlotSync includes booking conflict prevention to help prevent overlapping reservations for the same resource.

#### 5. How is user authentication handled?

SlotSync uses JWT-based authentication, password hashing with bcrypt, and HTTP-only cookies to manage authenticated sessions.

#### 6. What technologies are used to build SlotSync?

The frontend is built with React, Vite, and Tailwind CSS. The backend uses Node.js and Express.js, with MongoDB as the database.

#### 7. Is SlotSync deployed online?

Yes. The frontend is hosted on Vercel, the backend on Render, and the database is hosted on MongoDB Atlas.

#### 8. Can administrators manage booking requests?

Yes. Administrators can manage resources and review booking requests, including updating their booking status.## Optimizations

Several improvements and development practices were applied while building SlotSync to improve code maintainability, security, reliability, and user experience.

### Code & Architecture
- **Modular Backend Architecture:** Organized backend code into separate routes, controllers, middleware, models, and utility modules to improve maintainability and code reusability.
- **Reusable API Configuration:** Created a centralized Axios instance to manage the API base URL, request headers, and credential handling.
- **Environment-Based Configuration:** Used environment variables to separate local development and production configurations.

### Performance & Reliability
- **Database Query Management:** Used Mongoose to structure database operations and retrieve application data.
- **Booking Validation:** Added booking conflict checks to prevent overlapping reservations for the same resource.
- **API Rate Limiting:** Applied rate limiting to authentication endpoints to reduce repeated login and registration attempts.
- **Request Validation:** Used input validation to help prevent invalid data from reaching application logic.

### Security
- **Password Protection:** Used bcrypt to hash passwords before storing them.
- **Secure Authentication Cookies:** Used HTTP-only cookies for JWT-based authentication.
- **Role-Based Access Control:** Restricted administrative operations to authorized users.
- **Security Middleware:** Integrated Helmet and CORS configuration to improve API security.

### User Experience
- **Responsive Interface:** Used Tailwind CSS to build a responsive interface across different screen sizes.
- **Interactive Calendar:** Integrated FullCalendar to provide a visual way to view and manage bookings.
- **Booking Status Tracking:** Provided booking statuses to help users understand the progress of their requests.
## Lessons Learned

Building SlotSync helped me gain practical experience in full-stack web development, backend architecture, database management, authentication, and deployment.

### Key Learnings

- **Full-Stack Development:** Learned how to integrate a React frontend with a Node.js and Express backend to build a complete web application.
- **REST API Design:** Gained experience designing RESTful APIs and managing communication between frontend and backend.
- **Authentication & Authorization:** Implemented JWT-based authentication, HTTP-only cookies, password hashing with bcrypt, and role-based access control.
- **Database Management:** Learned to structure MongoDB collections, define Mongoose schemas, and manage relationships between users, resources, and bookings.
- **Booking Conflict Prevention:** Understood how to handle booking availability and prevent overlapping reservations.
- **Deployment:** Gained hands-on experience deploying the frontend on Vercel, backend on Render, and connecting the application to MongoDB Atlas.

### Challenges Faced & Solutions

- **Frontend–Backend Integration:** Initially faced issues connecting the deployed frontend with the backend. Resolved them by configuring environment variables, API base URLs, and CORS settings.
- **Authentication Across Domains:** Faced challenges with authentication cookies when deploying the frontend and backend on different platforms. Learned about credentialed requests, cookie security settings, and cross-origin configurations.
- **Booking Conflicts:** Needed to prevent multiple users from booking the same resource for overlapping time slots. Addressed this through booking validation and conflict-checking logic.
- **Production Deployment:** Learned that deployment requires more than simply hosting the application. Configuring environment variables, database connectivity, and production settings was essential.

### Key Takeaway

This project strengthened my understanding of how real-world full-stack applications are designed, developed, secured, integrated, and deployed. It also improved my debugging and problem-solving skills by exposing me to practical development challenges.
## Roadmap

- Additional browser support

- Add more integrations

## Intended Users

SlotSync is designed for:

- **Organizations:** Teams that need to manage shared resources and booking schedules.
- **Educational Institutions:** Colleges and universities managing shared rooms, labs, and facilities.
- **Businesses:** Companies coordinating meeting rooms and other shared resources.
- **Administrators:** People responsible for managing resources and reviewing booking requests.
## Appendix

### Useful Links

- **Live Application:** https://shedulo-omega.vercel.app
- **Backend API:** https://slotsync-backend-7oyi.onrender.com
- **API Documentation:** See the [API Reference](#api-reference) section above.

### Project Information

SlotSync is developed as a full-stack resource booking and management platform. It demonstrates frontend development, REST API design, authentication, role-based authorization, database management, and cloud deployment.

### Future Enhancements

- Email notifications for booking updates.
- Advanced calendar synchronization.
- Recurring booking support.
- Enhanced analytics and reporting.
- Automated testing and CI/CD integration.

### Acknowledgements

- [React](https://react.dev/)
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vercel](https://vercel.com/)
- [Render](https://render.com/)
