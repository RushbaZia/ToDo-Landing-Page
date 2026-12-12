const API_URL = "http://localhost:5000/api/tasks";

const addTaskBtn = document.getElementById("addTaskBtn");
const taskInput = document.getElementById("floatingInput");
const dueDateInput = document.getElementById("dueDateInput");
const prioritySelect = document.getElementById("prioritySelect");

const allTasks = document.getElementById("allTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");

// Utility: format date nicely
function formatDate(dateString) {
  if (!dateString) return "";
  const d = new Date(dateString);
  return d.toLocaleDateString();
}

// Utility: check if due soon
function isDueSoon(task) {
  if (!task.dueDate) return false;
  const now = new Date();
  const due = new Date(task.dueDate);
  const diff = (due - now) / (1000 * 60 * 60 * 24);
  return diff <= 2 && !task.completed;
}

// Load Tasks
async function loadTasks() {
  const res = await fetch(API_URL);
  const tasks = await res.json();

  allTasks.innerHTML = "";
  activeTasks.innerHTML = "";
  completedTasks.innerHTML = "";

  tasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";

    // Priority badge
    let badgeClass = "secondary";
    if (task.priority === "High") badgeClass = "danger";
    else if (task.priority === "Medium") badgeClass = "warning";
    else badgeClass = "success";

    // Reminder highlight
    const reminderText = isDueSoon(task) && task.priority === "High"
      ? `<span class="badge bg-danger ms-2">⚠️ Due Soon!</span>`
      : "";

    li.innerHTML = `
      <div>
        <span style="text-decoration:${task.completed ? "line-through" : "none"}">
          ${task.title}
        </span>
        <span class="badge bg-${badgeClass} ms-2">${task.priority || "Low"}</span>
        <small class="text-muted ms-2">
          (Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No deadline"})
        </small>
        ${reminderText}
      </div>
      <div>
        <button class="btn btn-sm btn-success me-1" onclick="toggleTask('${task._id}', ${task.completed},)">
          <i class="fa-solid fa-check"></i>
        </button>

        <button class="btn btn-sm btn-secondary me-1" onclick="editTask('${task._id}', '${task.title}', '${task.priority}', '${task.dueDate || ""}')"> <i class="fa-solid fa-pen"></i>
        </button>

        <button class="btn btn-sm btn-danger" onclick="deleteTask('${task._id}')">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;

    allTasks.appendChild(li);

    if (!task.completed) activeTasks.appendChild(li.cloneNode(true));
    else completedTasks.appendChild(li.cloneNode(true));
  });
}

// Add Task
addTaskBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = prioritySelect.value;
  if (!title) return alert("Please enter a task");

  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, dueDate, priority })
  });

  taskInput.value = "";
  dueDateInput.value = "";
  prioritySelect.value = "Low";
  loadTasks();
});

// Toggle Complete
async function toggleTask(id, completed) {
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: !completed })
  });
  loadTasks();
}

// Delete Task
async function deleteTask(id) {
  const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  const alertContainer = document.getElementById("alert-container");
  if (res.ok) {
    alertContainer.innerHTML = `
      <div class="alert alert-danger alert-dismissible fade show" role="alert"><i class="fa-solid fa-trash"></i>
        Task deleted successfully!
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;
    loadTasks();
  } else {
    alertContainer.innerHTML = `
      <div class="alert alert-warning alert-dismissible fade show" role="alert">
        Failed to delete task!
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;
  }
}


//Edit Task
function editTask(id, title, priority = "Low", dueDate = "") {
  document.getElementById("editTaskId").value = id;
  document.getElementById("editTitle").value = title;
  document.getElementById("editPriority").value = priority;
  document.getElementById("editDueDate").value = dueDate ? dueDate.split("T")[0] : "";

  const modal = new bootstrap.Modal(document.getElementById("editTaskModal"));
  modal.show();
}

async function saveEditedTask() {
  const id = document.getElementById("editTaskId").value;
  const title = document.getElementById("editTitle").value;
  const priority = document.getElementById("editPriority").value;
  const dueDate = document.getElementById("editDueDate").value;

  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, priority, dueDate })
  });

  bootstrap.Modal.getInstance(document.getElementById("editTaskModal")).hide();
  loadTasks();
}

// Initial Load
loadTasks();
