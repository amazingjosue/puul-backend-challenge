# Puul Backend Challenge

Backend API built with **NestJS**, **TypeScript**, and **PostgreSQL** for managing **users** and **tasks**.

This project was developed as a technical challenge and includes:

- User creation and listing
- Task creation, listing, update, and deletion
- Filtering and pagination for list endpoints
- User metrics based on completed tasks
- Task analytics endpoint
- Swagger documentation
- Dockerized setup

---

## Tech Stack

- **Node.js**
- **NestJS**
- **TypeScript**
- **PostgreSQL**
- **TypeORM**
- **Swagger / OpenAPI**
- **Docker / Docker Compose**

---

## Features

### Users
- Create a user
- List users with filters:
  - `name`
  - `email`
  - `role`
- Pagination:
  - `limit`
  - `offset`
- User metrics included in the response:
  - `completedTasksCount`
  - `completedTasksCostSum`

### Tasks
- Create a task
- List tasks ordered from newest to oldest
- Filter tasks by:
  - `title`
  - `dueDateFrom`
  - `dueDateTo`
  - `assignedUserId`
  - `assignedUserName`
  - `assignedUserEmail`
  - `status`
- Pagination:
  - `limit`
  - `offset`
- Update a task
- Delete a task

### Analytics
- Task completion rate
- Overdue active tasks count

### Extra
- Swagger docs available at `/docs`
- Health check endpoint at `/health`

---

## Project Structure

```bash
src/
  common/
    enums/
  health/
  tasks/
    dto/
    entities/
  users/
    dto/
    entities/
  app.module.ts
  main.ts
```

## Environment Variables

Create a .env file in the root of the project:

```bash
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=puul_challenge
```

You can also use the provided .env.example as a reference.

## Running the Project Locally
---
1. Install dependencies
npm install
2. Start PostgreSQL

You can use Docker for the database:

docker compose up -d db
3. Run the application
npm run start:dev

The API will be available at:

- http://localhost:3000

- Swagger: http://localhost:3000/docs

- Health: http://localhost:3000/health

### Running with Docker
---

To start the full project with API + PostgreSQL:

```bash
docker compose up --build
```

### Once everything is running:
---

API: http://localhost:3000

Swagger: http://localhost:3000/docs

Health: http://localhost:3000/health

Available Scripts:
```
npm run build
npm run start
npm run start:dev
npm run start:prod
npm run lint
npm run format
npm run test
npm run test:e2e
```

API Endpoints
Health
GET /health

Checks whether the API is running.

Example response:
```
{
  "status": "ok",
  "timestamp": "2026-03-19T18:30:00.000Z"
}
```
Users
POST /users

Create a new user.

Example request:
```
{
  "name": "Josue Ramirez",
  "email": "josue@test.com",
  "role": "admin"
}
```

GET /users

List users with filters and pagination.

Supported query params:
```
name
email
role
limit
offset
```

Example:

GET /users?role=admin&limit=10&offset=0

Example response:
```
{
  "data": [
    {
      "id": 1,
      "name": "Josue Ramirez",
      "email": "josue@test.com",
      "role": "admin",
      "completedTasksCount": 1,
      "completedTasksCostSum": 1500
    }
  ],
  "meta": {
    "total": 1,
    "limit": 10,
    "offset": 0
  }
}
```

Tasks
POST /tasks

Create a new task.

Example request:
```
{
  "title": "Implement users endpoint",
  "description": "Create users CRUD and validations",
  "estimatedHours": 6,
  "dueDate": "2026-03-25T18:00:00.000Z",
  "status": "active",
  "cost": 1500,
  "assigneeIds": [1]
}
```

GET /tasks

List tasks with filters, ordering, and pagination.

Supported query params:
```
title
dueDateFrom
dueDateTo
assignedUserId
assignedUserName
assignedUserEmail
status
limit
offset
```

Example:

GET /tasks?status=active&assignedUserId=1&limit=10&offset=0

Example response:
```
{
  "data": [
    {
      "id": 1,
      "title": "Implement users endpoint",
      "description": "Create users CRUD and validations",
      "estimatedHours": 6,
      "dueDate": "2026-03-25T18:00:00.000Z",
      "status": "active",
      "cost": "1500.00",
      "assignees": [
        {
          "id": 1,
          "name": "Josue Ramirez",
          "email": "josue@test.com",
          "role": "admin"
        }
      ],
      "createdAt": "2026-03-19T17:00:00.000Z",
      "updatedAt": "2026-03-19T17:00:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "limit": 10,
    "offset": 0
  }
}
```

PATCH /tasks/:id

Update an existing task.

Example request:
```
{
  "status": "completed"
}
```

DELETE /tasks/:id

Delete a task.

Example response:
```
{
  "message": "Task deleted successfully"
}
```
Analytics
GET /tasks/analytics

Returns task-related metrics.

Example response:
```
{
  "completionRate": 50,
  "overdueActiveTasks": 2
}
```
### Validation and Error Handling
---

This project uses NestJS global validation with ValidationPipe:

whitelist: true

forbidNonWhitelisted: true

transform: true

### Examples of handled errors:
---

400 Bad Request for invalid payloads

404 Not Found when task or assignee does not exist

409 Conflict when trying to create a user with a duplicated email

### Design Decisions
---
1. Tasks and users relationship

A task can be assigned to multiple users, so the relationship was implemented as many-to-many.

2. Pagination

Both /users and /tasks support simple pagination via limit and offset.

3. Analytics

The analytics endpoint returns:


completionRate: percentage of completed tasks

overdueActiveTasks: number of active tasks with due date in the past

4. Swagger

Swagger was added to make the API easier to review and test.

5. Docker support

Docker Compose was included so the project can be run with minimal setup.

Notes

The project uses synchronize: true for simplicity in the context of this challenge.

This setting is convenient for development and technical assessments, but it should not be used in production environments.

Authentication was intentionally not added because it was outside the challenge scope.

Quick Start
```
git clone <your-repository-url>
cd puul-backend
docker compose up --build
```

Then open:

http://localhost:3000/docs

http://localhost:3000/health

---
Author

Developed by Josue Ramirez.