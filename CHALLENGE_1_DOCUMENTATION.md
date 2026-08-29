# Progressive Student Dashboard --- Challenge 1

## 1. Project Overview

A full-stack student learning dashboard that authenticates students and
mentors, tracks lesson progress and study activity, and visualizes
learning insights.

The application provides:

-   Email/password authentication
-   STUDENT and MENTOR roles
-   Course and lesson information
-   Student-specific lesson progress
-   Study activity tracking
-   Overall and course-wise progress
-   7-day activity/time-series insights
-   Completion-status visualization
-   Responsive dashboard UI

------------------------------------------------------------------------

## 2. Technology Stack

### Frontend

-   React
-   TypeScript
-   Vite
-   React Router
-   Axios
-   React Context API for authentication state
-   Custom SVG charts for trend and completion visualizations
-   Responsive CSS

### Backend

-   Node.js
-   NestJS
-   TypeScript
-   Prisma ORM
-   MySQL
-   JWT authentication
-   Passport JWT
-   bcrypt
-   DTO validation
-   NestJS Guards and role-based authorization

### Database

The application uses the following core models:

-   `User`
-   `Course`
-   `Lesson`
-   `Progress`
-   `ActivityEvent`

------------------------------------------------------------------------

## 3. High-Level Architecture

``` text
React Frontend
      |
      | HTTP / JSON + Bearer JWT
      v
NestJS REST API
      |
      +-- Auth
      +-- Courses / Lessons
      +-- Progress
      +-- Activity
      +-- Dashboard
      |
      v
Prisma ORM
      |
      v
MySQL
```

------------------------------------------------------------------------

## 4. Authentication Flow

1.  User enters email and password on the login page.
2.  Frontend sends credentials to `POST /auth/login`.
3.  Backend finds the user by email.
4.  bcrypt verifies the password against `passwordHash`.
5.  Backend generates a JWT containing the authenticated user's identity
    and role.
6.  Frontend stores the token and user information.
7.  Protected API requests send `Authorization: Bearer <JWT>`.
8.  JWT authentication is handled by Passport/JWT strategy and
    `JwtAuthGuard`.
9.  `GET /auth/me` returns the authenticated user's profile.

Password hashes are never returned by the API.

------------------------------------------------------------------------

## 5. Roles

The application supports:

-   `STUDENT`
-   `MENTOR`

Role information is included in the authenticated user context and JWT
payload.

A reusable `@Roles()` decorator and `RolesGuard` are available for
future role-specific endpoints.

------------------------------------------------------------------------

# 6. API Documentation

Base URL:

``` text
http://localhost:<BACKEND_PORT>
```

All protected endpoints require:

``` http
Authorization: Bearer <JWT>
```

------------------------------------------------------------------------

## Authentication APIs

### POST `/auth/login`

Authenticates a student or mentor.

#### Request

``` json
{
  "email": "maya.patel@example.com",
  "password": "DashboardPassword123!"
}
```

#### Response

``` json
{
  "token": "<JWT>",
  "id": 1,
  "name": "Maya Patel",
  "email": "maya.patel@example.com",
  "role": "STUDENT"
}
```

> The exact response may include compatibility fields from the existing
> authentication implementation. `passwordHash` is never returned.

------------------------------------------------------------------------

### GET `/auth/me`

Returns the currently authenticated user's profile.

#### Authentication

Required.

#### Response

``` json
{
  "id": 1,
  "name": "Maya Patel",
  "email": "maya.patel@example.com",
  "role": "STUDENT"
}
```

------------------------------------------------------------------------

# Course APIs

### GET `/courses`

Returns available courses and their lessons.

Authentication required.

------------------------------------------------------------------------

### GET `/courses/:id`

Returns one course with its lessons.

Authentication required.

Returns `404` when the course does not exist.

------------------------------------------------------------------------

### GET `/courses/:courseId/lessons`

Returns lessons belonging to a course.

Authentication required.

Returns `404` when the course does not exist.

------------------------------------------------------------------------

### GET `/lessons/:id`

Returns a lesson and its course information.

Authentication required.

Returns `404` when the lesson does not exist.

------------------------------------------------------------------------

# Progress APIs

### GET `/progress`

Returns course-wise lesson progress for the authenticated student.

Example structure:

``` json
[
  {
    "courseId": 1,
    "courseTitle": "JavaScript Fundamentals",
    "lessons": [
      {
        "lessonId": 1,
        "lessonTitle": "Variables",
        "completed": true,
        "timeSpent": 35,
        "completedAt": "2026-08-28T10:00:00.000Z"
      }
    ]
  }
]
```

Only the authenticated student's progress is returned.

------------------------------------------------------------------------

### GET `/progress/:courseId`

Returns progress for a specific course for the authenticated student.

Returns `404` when the course does not exist.

------------------------------------------------------------------------

# Activity APIs

### POST `/activity`

Records a learning activity for the authenticated student.

#### Request

``` json
{
  "type": "STUDY_SESSION",
  "duration": 45
}
```

Supported activity types:

``` text
LESSON_STARTED
LESSON_COMPLETED
STUDY_SESSION
```

------------------------------------------------------------------------

### GET `/activity`

Returns the authenticated student's activity events, newest first.

Only the current student's activities are returned.

------------------------------------------------------------------------

# Dashboard API

### GET `/dashboard`

Returns aggregated learning insights for the authenticated student.

The response includes:

-   `totalCourses`
-   `totalLessons`
-   `completedLessons`
-   `overallProgressPercentage`
-   `totalTimeSpent`
-   `courseProgress`
-   `courseWiseProgress`
-   `last7DaysActivity`
-   `completionStatusDistribution`

Example:

``` json
{
  "totalCourses": 3,
  "totalLessons": 14,
  "completedLessons": 8,
  "overallProgressPercentage": 57.14,
  "totalTimeSpent": 312,
  "last7DaysActivity": [
    {
      "date": "2026-08-28",
      "duration": 45,
      "eventsCount": 3
    }
  ],
  "completionStatusDistribution": {
    "completed": 8,
    "inProgress": 3,
    "notStarted": 3
  }
}
```

This endpoint is the primary data source for the dashboard KPI cards and
visualizations.

------------------------------------------------------------------------

# 7. Frontend Dashboard

The dashboard contains:

### KPI Cards

-   Overall progress
-   Completed lessons
-   Total time spent
-   Active courses

### Visualizations

-   7-day activity trend line/area chart
-   Completion-status donut chart

### Course Progress

Each course displays:

-   Completion percentage
-   Progress bar
-   Lesson list
-   Completion status
-   Time spent
-   Completion date

### Recent Activity

Displays recent learning events and supports recording a study activity.

### Resilience

The UI includes:

-   Loading skeletons
-   API error state
-   Retry action
-   Manual refresh
-   Responsive layout

------------------------------------------------------------------------

# 8. Database Model Overview

### User

Stores:

-   id
-   name
-   email
-   passwordHash
-   role
-   createdAt

### Course

Stores course information and has many lessons.

### Lesson

Belongs to a course and contains lesson information and ordering.

### Progress

Connects a student with a lesson and tracks:

-   completed
-   timeSpent
-   completedAt

A unique constraint prevents duplicate progress records for the same
student and lesson.

### ActivityEvent

Stores learning activity events for a student, including:

-   activity type
-   duration
-   createdAt

An index on student and creation time supports time-series activity
queries.

------------------------------------------------------------------------

# 9. Seed Data

The seed database contains:

-   1 mentor
-   3 students
-   3 courses
-   14 lessons
-   19 progress records
-   21 activity events

Demo password:

``` text
DashboardPassword123!
```

Demo users:

``` text
mentor@example.com
maya.patel@example.com
liam.chen@example.com
jordan.lee@example.com
```

------------------------------------------------------------------------

# 10. Local Setup

### Backend

From the backend directory:

``` bash
npm install
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

### Frontend

From the frontend directory:

``` bash
npm install
npm run dev
```

Configure the project's `.env` file with the database and authentication
values expected by the existing configuration.

Do not commit real credentials or secrets.

------------------------------------------------------------------------

# 11. Verification

### Backend

``` bash
npm test
npm run build
npm run lint
```

Current verification:

-   40 backend tests passed
-   Backend build passed
-   Backend lint passed

### Frontend

``` bash
npm test
npm run build
npm run lint
```

Current verification:

-   7 frontend tests passed
-   Frontend build passed
-   Frontend lint passed

------------------------------------------------------------------------

# 12. Security Considerations

-   Passwords are stored as bcrypt-compatible hashes.
-   Password hashes are never exposed through API responses.
-   Protected APIs require JWT authentication.
-   Student APIs scope data using the authenticated user's ID.
-   Role-based authorization is available through `RolesGuard`.
-   Validation rejects invalid request data.
-   Global exception handling provides consistent API errors.

------------------------------------------------------------------------

# 13. Screenshots

Add the following screenshots to the final submission:

1.  Login page
2.  Student dashboard overview with KPI cards
3.  Course-wise progress section
4.  7-day activity trend chart
5.  Completion-status donut chart
6.  Recent activity section

Suggested directory:

``` text
docs/
  screenshots/
    login.png
    dashboard-overview.png
    course-progress.png
    activity-trend.png
    completion-status.png
    recent-activity.png
```

------------------------------------------------------------------------

# 14. Scope

### Implemented Core Requirements

-   Email authentication
-   Student and mentor roles
-   Completed lesson tracking
-   Time tracking
-   Course-wise progress
-   Trend visualization
-   Donut visualization
-   Authentication APIs
-   Dashboard aggregation
-   Time-series data
-   Lesson APIs
-   Activity APIs
-   Seed data
-   Responsive UI
-   Tests

### Optional Stretch Features

The following were intentionally not implemented because they are
optional:

-   Adaptive recommendations
-   CSV export
-   Dedicated mentor dashboard

------------------------------------------------------------------------

# 15. Submission Summary

The application implements the core requirements of the Progressive
Student Dashboard challenge using a React + TypeScript frontend and
NestJS + Prisma + MySQL backend.

The backend exposes authentication, course, lesson, progress, activity,
and dashboard APIs. The frontend consumes these APIs to provide a
responsive dashboard with learning KPIs, course progress, activity
trends, completion distribution, and recent activity.

All existing automated tests, builds, and lint checks pass successfully.
