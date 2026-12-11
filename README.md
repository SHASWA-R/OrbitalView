# OrbitalView (OrbitView)

Enterprise project, budget, and resource management platform built with **Spring Boot 3 (Java 17)**, **MySQL**, **JWT RBAC**, and **React 19 + Redux Toolkit**. Features strategic dashboards, department budget tracking, milestone management, resource allocation, and automated project expiration.

## Key Features

- **JWT Authentication & Role-Based Access Control (RBAC)**
  - Stateless JWT authentication with Spring Security.
  - Five user roles: `STRATEGIC_DIRECTOR`, `DEPARTMENT_HEAD`, `PROJECT_MANAGER`, `RESOURCE_CONTRIBUTOR`, and `FINANCE_OFFICER`.
  - Frontend permission guards and role-aware UI controls.
- **Strategic Overview Dashboard**
  - Real-time KPI summaries, project status breakdowns (`PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `CANCELLED`, `EXPIRED`), and domain analytics powered by Chart.js.
- **Department & Budget Management**
  - Track department codes, total annual budgets, and remaining budgets with validation against budget overruns.
- **Project & Milestone Lifecycle**
  - Create, update, and monitor projects across departments.
  - Automated background scheduler (`ProjectStatusScheduler`) that marks overdue projects as `EXPIRED`.
- **Operations Hub & Resource Allocation**
  - Assign contributors/resources to projects with conflict and capacity validation.
- **Executive Reporting & API Documentation**
  - Global departmental summary reports (`/api/reports/global-summary`) and dashboard stats (`/api/stats/dashboard`).
  - Interactive Swagger / OpenAPI UI via SpringDoc (`/swagger-ui.html`).

## Tech Stack

### Backend (`backend/`)
- Java 17 & Spring Boot 3.2.5
- Spring Data JPA & MySQL
- Spring Security & JWT (`jjwt`)
- SpringDoc OpenAPI (Swagger UI)
- Lombok & Maven

### Frontend (`frontend/`)
- React 19 & React Router DOM v6
- Redux Toolkit & React Redux
- Axios
- Chart.js & `react-chartjs-2`

## Project Structure

```text
├── backend/    # Spring Boot REST API, JPA entities, security, scheduler, and services
└── frontend/   # React SPA, Redux store, role permissions, charts, and views
```

## Getting Started

### Prerequisites
- Java 17+
- Maven (or included `./mvnw` wrapper)
- Node.js & npm
- MySQL Server

### Backend Setup
1. Configure your MySQL connection in `backend/src/main/resources/application.properties`.
2. Start the backend server:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
3. Open Swagger UI at `http://localhost:8080/swagger-ui.html`.

### Frontend Setup
1. Install dependencies and start the development server:
   ```bash
   cd frontend
   npm install
   npm start
   ```
