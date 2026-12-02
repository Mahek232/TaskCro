const taskList = document.getElementById("task-list");
const modal = document.getElementById("modal");
const form = document.getElementById("task-form");
const errorBox = document.getElementById("form-error");
let tasks = [];
let editingId = null;

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Something went wrong.");
  return result;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function updateStats() {
  document.getElementById("total-count").textContent = tasks.length;
  document.getElementById("pending-count").textContent = tasks.filter(t => t.status === "Pending").length;
  document.getElementById("completed-count").textContent = tasks.filter(t => t.status === "Completed").length;
}

function renderTasks() {
  updateStats();
  const search = document.getElementById("search").value.toLowerCase();
  const status = document.getElementById("status-filter").value;
  const visible = tasks.filter(task =>
    (status === "All" || task.status === status) &&
    (task.title.toLowerCase().includes(search) || task.description.toLowerCase().includes(search))
  );

  if (!visible.length) {
    taskList.innerHTML = `<div class="empty-state"><div>☑</div><h3>${tasks.length ? "No matching tasks" : "No tasks yet"}</h3><p>${tasks.length ? "Try another search or filter." : "Add your first task to get started."}</p></div>`;
    return;
  }

  taskList.innerHTML = visible.map(task => `
    <article class="task-item ${task.status === "Completed" ? "done" : ""}">
      <input class="task-check" type="checkbox" aria-label="Mark ${escapeHTML(task.title)} completed"
        data-action="toggle" data-id="${escapeHTML(task.id)}" ${task.status === "Completed" ? "checked" : ""}>
      <div class="task-main"><strong>${escapeHTML(task.title)}</strong>
        ${task.description ? `<p>${escapeHTML(task.description)}</p>` : ""}
      </div>
      <div class="task-meta">
        <span class="pill">${escapeHTML(task.type)}</span>
        <span class="pill priority-${task.priority.toLowerCase()}">${escapeHTML(task.priority)}</span>
        ${task.dueDate ? `<span class="due">${escapeHTML(task.dueDate)}</span>` : ""}
      </div>
      <button class="icon-btn" data-action="edit" data-id="${escapeHTML(task.id)}" aria-label="Edit task">✎</button>
      <button class="icon-btn" data-action="delete" data-id="${escapeHTML(task.id)}" aria-label="Delete task">⌫</button>
    </article>
  `).join("");
}

async function loadTasks() {
  try {
    tasks = await api("/api/tasks");
    renderTasks();
  } catch (error) {
    taskList.innerHTML = `<div class="empty-state"><h3>Could not load tasks</h3><p>${escapeHTML(error.message)}</p></div>`;
  }
}

function openModal(task = null) {
  editingId = task ? task.id : null;
  form.reset();
  errorBox.textContent = "";
  document.getElementById("form-title").textContent = task ? "Edit task" : "Create a task";
  document.getElementById("save-btn").textContent = task ? "Update Task" : "Save Task";
  if (task) {
    for (const key of ["title", "description", "type", "priority", "dueDate"]) {
      form.elements[key].value = task[key] || "";
    }
  }
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  form.elements.title.focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  editingId = null;
}

document.getElementById("open-form").addEventListener("click", () => openModal());
document.getElementById("close-form").addEventListener("click", closeModal);
document.getElementById("cancel-form").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

form.addEventListener("submit", async event => {
  event.preventDefault();
  errorBox.textContent = "";
  const payload = Object.fromEntries(new FormData(form).entries());
  try {
    if (editingId) {
      await api(`/api/tasks/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
    } else {
      await api("/api/tasks", { method: "POST", body: JSON.stringify(payload) });
    }
    closeModal();
    await loadTasks();
  } catch (error) {
    errorBox.textContent = error.message;
  }
});

taskList.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  if (!button || button.dataset.action === "toggle") return;
  const task = tasks.find(item => item.id === button.dataset.id);
  if (!task) return;

  try {
    if (button.dataset.action === "edit") openModal(task);
    if (button.dataset.action === "delete" && confirm(`Delete "${task.title}"?`)) {
      await api(`/api/tasks/${task.id}`, { method: "DELETE" });
      await loadTasks();
    }
  } catch (error) {
    alert(error.message);
  }
});

taskList.addEventListener("change", async event => {
  const checkbox = event.target.closest('[data-action="toggle"]');
  if (!checkbox) return;
  const task = tasks.find(item => item.id === checkbox.dataset.id);
  if (!task) return;
  try {
    await api(`/api/tasks/${task.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: checkbox.checked ? "Completed" : "Pending" })
    });
    await loadTasks();
  } catch (error) {
    alert(error.message);
  }
});

document.getElementById("search").addEventListener("input", renderTasks);
document.getElementById("status-filter").addEventListener("change", renderTasks);

loadTasks();
