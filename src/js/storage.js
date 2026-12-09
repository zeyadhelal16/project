/**
 * LocalStorage persistence for tasks.
 * Keeps storage concerns separate from task logic and DOM.
 */

export const STORAGE_KEY = "taskflow.tasks";

/**
 * Determine whether a value looks like a valid task.
 * @param {any} value
 * @returns {boolean}
 */
function isValidTask(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    typeof value.completed === "boolean" &&
    typeof value.createdAt === "string"
  );
}

/**
 * Load tasks from storage.
 * @param {Storage} storage - a Storage-like object (defaults to global localStorage)
 * @param {string} [key]
 * @returns {import('./tasks.js').Task[]}
 */
export function loadTasks(storage = globalThis.localStorage, key = STORAGE_KEY) {
  if (!storage || typeof storage.getItem !== "function") return [];
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    // Corrupted data should not crash the app.
    return [];
  }
}

/**
 * Save tasks to storage.
 * @param {import('./tasks.js').Task[]} tasks
 * @param {Storage} storage
 * @param {string} [key]
 * @returns {boolean} true when saved successfully
 */
export function saveTasks(tasks, storage = globalThis.localStorage, key = STORAGE_KEY) {
  if (!storage || typeof storage.setItem !== "function") return false;
  try {
    const safeTasks = Array.isArray(tasks) ? tasks.filter(isValidTask) : [];
    storage.setItem(key, JSON.stringify(safeTasks));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clear stored tasks.
 * @param {Storage} storage
 * @param {string} [key]
 */
export function clearTasks(storage = globalThis.localStorage, key = STORAGE_KEY) {
  if (!storage || typeof storage.removeItem !== "function") return;
  try {
    storage.removeItem(key);
  } catch {
    // ignore
  }
}
