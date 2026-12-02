const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "tasks.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readTasks() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

app.get("/api/tasks", (req, res) => {
  res.json(readTasks());
});

app.post("/api/tasks", (req, res) => {
  const { title, description = "", type = "Individual", priority = "Medium", dueDate = "" } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Task title is required." });
  }

  const tasks = readTasks();
  const task = {
    id: Date.now().toString(),
    title: title.trim(),
    description: description.trim(),
    type,
    priority,
    dueDate,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  tasks.unshift(task);
  saveTasks(tasks);
  res.status(201).json(task);
});

app.put("/api/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(task => task.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Task not found." });
  }

  const allowed = ["title", "description", "type", "priority", "dueDate", "status"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) tasks[index][key] = req.body[key];
  }

  if (!tasks[index].title || !tasks[index].title.trim()) {
    return res.status(400).json({ message: "Task title cannot be empty." });
  }

  saveTasks(tasks);
  res.json(tasks[index]);
});

app.delete("/api/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const updated = tasks.filter(task => task.id !== req.params.id);

  if (updated.length === tasks.length) {
    return res.status(404).json({ message: "Task not found." });
  }

  saveTasks(updated);
  res.json({ message: "Task deleted successfully." });
});

app.listen(PORT, () => {
  console.log(`TaskCro is running at http://localhost:${PORT}`);
});
