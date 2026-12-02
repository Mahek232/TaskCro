# TaskCro – Task Management System

TaskCro is a simple task management web application built with JavaScript and Node.js. It helps users create, organize, manage, and track individual and team tasks.

## Features

- Create tasks with a title, description, task type, priority, and due date.
- Edit and delete existing tasks.
- Mark tasks as pending or completed.
- Search tasks by title or description.
- Filter tasks by status.
- View a dashboard with total, pending, and completed task counts.
- Store tasks in a local JSON file.

## Technologies Used

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express.js
- **Storage:** JSON file (`data/tasks.json`)

## Project Structure

```text
TaskCro/
├── data/
│   └── tasks.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── package.json
├── README.md
└── server.js
```

## How to Run the Project

1. Install [Node.js](https://nodejs.org/) on your computer.
2. Download or clone this repository.
3. Open the project folder in a terminal.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the server:

   ```bash
   npm start
   ```

6. Open this address in your browser:

   ```text
   http://localhost:3000
   ```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Note

This is a portfolio/demo implementation based on the TaskCro project description. It is not a copy of any previous private or original project source code. Tasks are stored locally in `data/tasks.json`; this demo does not include user login or cloud database support.
