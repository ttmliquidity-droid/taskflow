const STORAGE_KEY = "taskflow.tasks.v1";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const count = document.getElementById("task-count");
const clearDoneBtn = document.getElementById("clear-done");
const filterButtons = Array.from(document.querySelectorAll(".filter"));
const template = document.getElementById("task-template");

let tasks = loadTasks();
let filter = "all"; // all | active | done

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function visibleTasks() {
  if (filter === "active") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

function render() {
  list.innerHTML = "";

  const items = visibleTasks();
  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent =
      filter === "done"
        ? "No completed tasks yet."
        : filter === "active"
          ? "No active tasks. Enjoy the calm."
          : "No tasks yet. Add one above.";
    list.appendChild(empty);
  } else {
    for (const task of items) {
      const node = template.content.cloneNode(true);
      const li = node.querySelector(".task");
      const check = node.querySelector(".task__check");
      const text = node.querySelector(".task__text");
      const del = node.querySelector(".task__delete");

      text.textContent = task.text;
      check.checked = task.done;
      li.classList.toggle("is-done", task.done);

      check.addEventListener("change", () => {
        task.done = check.checked;
        saveTasks();
        render();
      });

      del.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveTasks();
        render();
      });

      list.appendChild(node);
    }
  }

  const remaining = tasks.filter((t) => !t.done).length;
  count.textContent = `${remaining} left · ${tasks.length} total`;

  clearDoneBtn.disabled = !tasks.some((t) => t.done);
  clearDoneBtn.style.opacity = clearDoneBtn.disabled ? 0.5 : 1;
  clearDoneBtn.style.cursor = clearDoneBtn.disabled ? "not-allowed" : "pointer";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = "";
  input.focus();
  saveTasks();
  render();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    render();
  });
});

clearDoneBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  render();
});

render();
