import {
  addTask,
  deleteTask,
  toggleTask,
  filterTasks,
  countTotal,
  countRemaining,
  countCompleted
} from "./tasks.js";
import { loadTasks, saveTasks } from "./storage.js";

/**
 * Create the TaskFlow app bound to a document/root.
 * This factory makes the UI wiring testable if needed.
 */
export function createApp(doc = document, storage = globalThis.localStorage) {
  const form = doc.getElementById("task-form");
  const input = doc.getElementById("task-input");
  const list = doc.getElementById("task-list");
  const emptyState = doc.getElementById("empty-state");
  const totalEl = doc.getElementById("stat-total");
  const remainingEl = doc.getElementById("stat-remaining");
  const completedEl = doc.getElementById("stat-completed");
  const summaryEl = doc.getElementById("list-summary");
  const filterButtons = Array.from(doc.querySelectorAll(".filter-btn"));
  const toastContainer = doc.getElementById("toast-container");
  const dateEl = doc.getElementById("header-date");
  const hintEl = doc.getElementById("form-hint");

  let tasks = loadTasks(storage);
  let currentFilter = "all";

  function showToast(message, type = "success") {
    if (!toastContainer) return;
    const toast = doc.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    toastContainer.appendChild(toast);
    // trigger enter animation
    requestAnimationFrame(() => {
      toast.classList.add("visible");
    });
    setTimeout(() => {
      toast.classList.remove("visible");
      toast.addEventListener("transitionend", () => toast.remove(), { once: true });
    }, 2600);
  }

  function setHint(message, isError = false) {
    if (!hintEl) return;
    hintEl.textContent = message;
    hintEl.classList.toggle("error", isError);
  }

  function persist() {
    saveTasks(tasks, storage);
  }

  function getVisibleTasks() {
    return filterTasks(tasks, currentFilter);
  }

  function formatDate(isoString) {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch {
      return "";
    }
  }

  function render() {
    const visible = getVisibleTasks();
    const total = countTotal(tasks);
    const remaining = countRemaining(tasks);
    const completed = countCompleted(tasks);

    if (totalEl) totalEl.textContent = String(total);
    if (remainingEl) remainingEl.textContent = String(remaining);
    if (completedEl) completedEl.textContent = String(completed);
    if (summaryEl) {
      const label = total === 1 ? "task" : "tasks";
      summaryEl.textContent = `${total} ${label}`;
    }

    // Empty state: show when there are no tasks for the current filter
    const showEmpty = visible.length === 0;
    if (emptyState) {
      emptyState.classList.toggle("hidden", !showEmpty);
      const title = emptyState.querySelector(".empty-title");
      const text = emptyState.querySelector(".empty-text");
      if (title && text) {
        if (total === 0) {
          title.textContent = "No tasks yet";
          text.textContent = "Add your first task above and start getting things done.";
        } else if (currentFilter === "active") {
          title.textContent = "All caught up!";
          text.textContent = "You have no active tasks. Nice work.";
        } else if (currentFilter === "completed") {
          title.textContent = "No completed tasks";
          text.textContent = "Tasks you finish will appear here.";
        } else {
          title.textContent = "No tasks";
          text.textContent = "Nothing to show.";
        }
      }
    }

    // Render list
    if (!list) return;
    list.innerHTML = "";

    visible.forEach((task) => {
      const li = doc.createElement("li");
      li.className = `task-item${task.completed ? " is-completed" : ""}`;
      li.dataset.id = task.id;

      const toggle = doc.createElement("button");
      toggle.className = "task-toggle";
      toggle.type = "button";
      toggle.dataset.action = "toggle";
      toggle.setAttribute("aria-pressed", String(task.completed));
      toggle.setAttribute("aria-label", task.completed ? `Mark "${task.text}" as active` : `Mark "${task.text}" as completed`);
      toggle.innerHTML =
        '<svg class="check-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

      const body = doc.createElement("div");
      body.className = "task-body";

      const title = doc.createElement("p");
      title.className = "task-title";
      title.textContent = task.text;

      const meta = doc.createElement("p");
      meta.className = "task-meta";
      meta.textContent = `Added ${formatDate(task.createdAt)}`;

      body.appendChild(title);
      body.appendChild(meta);

      const badge = doc.createElement("span");
      badge.className = `task-badge ${task.completed ? "badge-completed" : "badge-active"}`;
      badge.textContent = task.completed ? "Done" : "Active";

      const del = doc.createElement("button");
      del.className = "task-delete";
      del.type = "button";
      del.dataset.action = "delete";
      del.setAttribute("aria-label", `Delete "${task.text}"`);
      del.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M7 7l1 12h8l1-12"/></svg>';

      li.appendChild(toggle);
      li.appendChild(body);
      li.appendChild(badge);
      li.appendChild(del);
      list.appendChild(li);
    });
  }

  function setFilter(nextFilter) {
    currentFilter = nextFilter;
    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === nextFilter;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    render();
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!input) return;
    const raw = input.value;
    try {
      const result = addTask(tasks, raw);
      tasks = result.tasks;
      persist();
      input.value = "";
      setHint("Press Enter to add. Max 140 characters.", false);
      render();
      showToast("Task added.", "success");
      input.focus();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not add task.";
      setHint(message, true);
      showToast(message, "error");
      input.focus();
    }
  }

  function handleListClick(event) {
    const target = event.target;
    const button = target.closest("button[data-action]");
    if (!button) return;
    const li = button.closest(".task-item");
    if (!li) return;
    const id = li.dataset.id;
    const action = button.dataset.action;

    if (action === "toggle") {
      const before = tasks.find((t) => t.id === id);
      tasks = toggleTask(tasks, id);
      persist();
      render();
      if (before) {
        showToast(before.completed ? "Task marked as active." : "Task completed.", "success");
      }
    } else if (action === "delete") {
      tasks = deleteTask(tasks, id);
      persist();
      render();
      showToast("Task deleted.", "info");
    }
  }

  function setHeaderDate() {
    if (!dateEl) return;
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function bindEvents() {
    if (form) form.addEventListener("submit", handleSubmit);
    if (list) list.addEventListener("click", handleListClick);
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => setFilter(btn.dataset.filter || "all"));
    });
    if (input) {
      input.addEventListener("input", () => {
        if (hintEl && hintEl.classList.contains("error")) {
          setHint("Press Enter to add. Max 140 characters.", false);
        }
      });
    }
  }

  function init() {
    setHeaderDate();
    bindEvents();
    render();
  }

  return {
    init,
    // exposed for testing/debugging if needed
    getState: () => ({ tasks: [...tasks], currentFilter }),
    setFilter,
    render
  };
}
