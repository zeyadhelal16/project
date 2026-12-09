/**
 * Task data model and pure operations.
 * All functions are pure: they return new state and never mutate inputs.
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} text
 * @property {boolean} completed
 * @property {string} createdAt
 */

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Validate and normalize a task title.
 * @param {unknown} text
 * @returns {string} trimmed text
 * @throws {Error} when text is empty or whitespace-only
 */
export function normalizeTaskText(text) {
  if (typeof text !== "string") {
    throw new Error("Task text must be a string.");
  }
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new Error("Task cannot be empty.");
  }
  return trimmed;
}

/**
 * Create a new task object.
 * @param {string} text
 * @param {{ id?: string, createdAt?: string, idGenerator?: () => string }} [options]
 * @returns {Task}
 */
export function createTask(text, options = {}) {
  const normalized = normalizeTaskText(text);
  const idGenerator = options.idGenerator || generateId;
  return {
    id: options.id || idGenerator(),
    text: normalized,
    completed: false,
    createdAt: options.createdAt || new Date().toISOString()
  };
}

/**
 * Add a task to a list. Returns a new list.
 * @param {Task[]} tasks
 * @param {string} text
 * @param {{ id?: string, createdAt?: string, idGenerator?: () => string }} [options]
 * @returns {{ tasks: Task[], task: Task }}
 */
export function addTask(tasks, text, options = {}) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const task = createTask(text, options);
  return { tasks: [...safeTasks, task], task };
}

/**
 * Delete a task by id. Returns a new list.
 * @param {Task[]} tasks
 * @param {string} id
 * @returns {Task[]}
 */
export function deleteTask(tasks, id) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  return safeTasks.filter((task) => task.id !== id);
}

/**
 * Toggle a task's completed status. Returns a new list.
 * @param {Task[]} tasks
 * @param {string} id
 * @returns {Task[]}
 */
export function toggleTask(tasks, id) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  return safeTasks.map((task) => {
    if (task.id !== id) return task;
    return { ...task, completed: !task.completed };
  });
}

/**
 * Filter tasks by status.
 * @param {Task[]} tasks
 * @param {"all"|"active"|"completed"} filter
 * @returns {Task[]}
 */
export function filterTasks(tasks, filter) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  switch (filter) {
    case "active":
      return safeTasks.filter((task) => !task.completed);
    case "completed":
      return safeTasks.filter((task) => task.completed);
    case "all":
    default:
      return [...safeTasks];
  }
}

/**
 * Count total tasks.
 * @param {Task[]} tasks
 * @returns {number}
 */
export function countTotal(tasks) {
  return Array.isArray(tasks) ? tasks.length : 0;
}

/**
 * Count remaining (active) tasks.
 * @param {Task[]} tasks
 * @returns {number}
 */
export function countRemaining(tasks) {
  if (!Array.isArray(tasks)) return 0;
  return tasks.filter((task) => !task.completed).length;
}

/**
 * Count completed tasks.
 * @param {Task[]} tasks
 * @returns {number}
 */
export function countCompleted(tasks) {
  if (!Array.isArray(tasks)) return 0;
  return tasks.filter((task) => task.completed).length;
}
