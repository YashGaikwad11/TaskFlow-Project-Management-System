# TaskFlow – Project & Task Management System

A full-stack MERN application designed to simplify project management, task organization, progress tracking, and productivity monitoring through an interactive dashboard.

---

## 1. Project Overview

TaskFlow is a web-based project and task management application that helps users organize projects, manage tasks, set priorities, monitor deadlines, and track overall progress from a centralized dashboard.

The application provides a clean, responsive interface with a REST API backend and MongoDB database.

### Key Objectives

- Simplify project and task management.
- Track task progress and completion.
- Organize work based on priority and deadlines.
- Provide a centralized dashboard for productivity monitoring.
- Deliver a responsive and user-friendly experience.

---

## 2. Features and Functionality

### Dashboard
- Overview of total projects and tasks.
- Pending, in-progress, and completed task statistics.
- High-priority task count.
- Overall task completion progress.
- Quick overview of workspace activity.
- Recent projects and tasks.

### Project Management
- Create new projects.
- View project information.
- Update project details.
- Delete projects.
- Manage project status:
  - Active
  - Completed
  - On Hold
- Search projects.

### Task Management
- Create and manage tasks.
- Assign tasks to projects.
- Set task priorities:
  - Low
  - Medium
  - High
- Track task status:
  - Pending
  - In Progress
  - Completed
- Add task descriptions and due dates.
- Search and filter tasks.
- Update and delete tasks.

### User Interface
- Modern SaaS-style dashboard.
- Responsive application layout.
- Sidebar navigation.
- Global search interface.
- Notification interface.
- User profile panel.
- Workspace settings panel.
- Help & Support section with FAQs.

**Note:** Profile information and notification preferences are currently stored in browser localStorage. They are not connected to a user authentication backend.

---

## 3. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| HTTP Requests | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Testing | Postman |
| Development Tools | VS Code, Git, GitHub, Code0 |

---

## 4. Project Architecture

TaskFlow follows a client-server architecture.

```text
TaskFlow
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
├── screenshots/
│   ├── dashboard.webp
│   ├── projects.webp
│   ├── tasks.webp
│   ├── settings.webp
│   └── help-support.webp
│
├── .gitignore
└── README.md
```

*The architecture above is illustrative. Refer to the actual repository for the exact folder and file names.*

### Architecture Flow

1. The user interacts with the React frontend.
2. Axios sends HTTP requests to the Express REST API.
3. Express routes process incoming requests.
4. Mongoose communicates with MongoDB.
5. The backend returns JSON responses.
6. React updates the interface with the received data.

---

## 5. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB Atlas account or local MongoDB installation
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/YashGaikwad11/TaskFlow-Project-Management-System.git
```

Navigate to the project directory:

```bash
cd TaskFlow-Project-Management-System
```

### Step 2: Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB connection string.

Start the backend server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### Step 3: Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 6. API Endpoints

Base URL:

`http://localhost:5000/api`

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend status |

### Project APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | Retrieve all projects |
| POST | `/projects` | Create a project |
| GET | `/projects/:id` | Retrieve a project by ID |
| PUT | `/projects/:id` | Update a project |
| DELETE | `/projects/:id` | Delete a project |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tasks` | Retrieve all tasks |
| POST | `/tasks` | Create a task |
| GET | `/tasks/:id` | Retrieve a task by ID |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

### Dashboard API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/stats` | Retrieve dashboard statistics |

---

## 7. Application Screenshots

### 7.1 Dashboard

The dashboard provides an overview of projects, tasks, completion progress, and workspace activity.

![TaskFlow Dashboard](screenshots/dashboard.webp)

### 7.2 Projects Management

Manage projects, view descriptions, monitor project statuses, and organize workspace activities.

![TaskFlow Projects](screenshots/projects.webp)

### 7.3 Task Management

Create, organize, prioritize, and monitor tasks with their respective statuses and due dates.

![TaskFlow Tasks](screenshots/tasks.webp)

### 7.4 Workspace Settings

Configure workspace notification preferences.

![TaskFlow Settings](screenshots/settings.webp)

### 7.5 Help & Support

Access frequently asked questions and guidance for using TaskFlow.

![TaskFlow Help and Support](screenshots/help-support.webp)

---

## 8. AI-Assisted Development – Code0

Code0 was used as an AI-assisted development tool to support the development process, improve productivity, and assist with coding-related tasks.

### Tasks Performed with Code0

1. **React Component Development:** Assisted in creating and structuring reusable React components for the dashboard, navigation bar, and sidebar.

2. **API Integration:** Assisted with understanding and implementing frontend communication with backend REST APIs using Axios.

3. **Debugging and Error Resolution:** Helped identify and resolve React, JavaScript, and API integration issues during development.

4. **UI Improvements:** Assisted in refining the dashboard layout, component styling, responsiveness, and overall user experience.

AI-generated suggestions were reviewed, modified where necessary, and tested before being incorporated into the application.

**Code0 Extension:**

https://marketplace.visualstudio.com/items?itemName=frigga.code0

---

## 9. Testing

The following application areas were tested or should be verified before final submission:

- Backend server connectivity.
- MongoDB database connectivity.
- Project creation, editing, and deletion.
- Task creation, editing, and deletion.
- Task status and priority updates.
- Dashboard statistics.
- Frontend and backend integration.
- Data persistence after refreshing the application.
- Settings and profile preference persistence.

---

## 10. Future Enhancements

The following features can be considered for future versions:

- User authentication and authorization.
- Team collaboration and task assignment.
- Real-time notifications.
- Email reminders for deadlines.
- Advanced analytics and reporting.
- Role-based access control.
- File attachments for tasks.
- Calendar-based task scheduling.

---

## 11. Author

**Yash Gaikwad**

GitHub: https://github.com/YashGaikwad11

Project Repository:

https://github.com/YashGaikwad11/TaskFlow-Project-Management-System

---

## 12. License

This project was developed as part of a technical recruitment assessment.
