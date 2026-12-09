import { describe, it, expect, beforeEach } from "vitest";
import {
  normalizeTaskText,
  createTask,
  addTask,
  deleteTask,
  toggleTask,
  filterTasks,
  countTotal,
  countRemaining,
  countCompleted
} from "../src/js/tasks.js";

describe("normalizeTaskText", () => {
  it("trims and returns valid text", () => {
    expect(normalizeTaskText("  Buy milk  ")).toBe("Buy milk");
  });

  it("rejects empty strings", () => {
    expect(() => normalizeTaskText("")).toThrow("Task cannot be empty.");
  });

  it("rejects whitespace-only strings", () => {
    expect(() => normalizeTaskText("    \n\t  ")).toThrow("Task cannot be empty.");
  });

  it("rejects non-string input", () => {
    expect(() => normalizeTaskText(null)).toThrow("Task text must be a string.");
  });
});

describe("createTask", () => {
  it("creates a task with the expected shape", () => {
    const task = createTask("Read book", {
      id: "fixed-id",
      createdAt: "2026-01-01T00:00:00.000Z"
    });
    expect(task).toEqual({
      id: "fixed-id",
      text: "Read book",
      completed: false,
      createdAt: "2026-01-01T00:00:00.000Z"
    });
  });

  it("uses a custom id generator when id is not provided", () => {
    const task = createTask("Test", { idGenerator: () => "gen-1" });
    expect(task.id).toBe("gen-1");
  });
});

describe("addTask", () => {
  it("adds a task to the list", () => {
    const { tasks, task } = addTask([], "First task", {
      id: "t1",
      createdAt: "2026-01-01T00:00:00.000Z"
    });
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toEqual(task);
    expect(task.text).toBe("First task");
    expect(task.completed).toBe(false);
  });

  it("does not mutate the original list", () => {
    const original = [{ id: "a", text: "A", completed: false, createdAt: "2026-01-01T00:00:00.000Z" }];
    const { tasks } = addTask(original, "B", { id: "b", createdAt: "2026-01-02T00:00:00.000Z" });
    expect(tasks).toHaveLength(2);
    expect(original).toHaveLength(1);
    expect(tasks).not.toBe(original);
  });

  it("rejects empty tasks", () => {
    expect(() => addTask([], "")).toThrow("Task cannot be empty.");
  });

  it("rejects whitespace-only tasks", () => {
    expect(() => addTask([], "   ")).toThrow("Task cannot be empty.");
  });

  it("handles a non-array tasks input defensively", () => {
    const { tasks } = addTask(null, "Hello", { id: "x", createdAt: "2026-01-01T00:00:00.000Z" });
    expect(tasks).toHaveLength(1);
    expect(tasks[0].text).toBe("Hello");
  });
});

describe("deleteTask", () => {
  const base = [
    { id: "1", text: "One", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "2", text: "Two", completed: true, createdAt: "2026-01-02T00:00:00.000Z" }
  ];

  it("deletes a task by id", () => {
    const result = deleteTask(base, "1");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
  });

  it("returns the same-length list when id is not found", () => {
    const result = deleteTask(base, "missing");
    expect(result).toHaveLength(2);
  });

  it("does not mutate the original list", () => {
    const result = deleteTask(base, "1");
    expect(base).toHaveLength(2);
    expect(result).not.toBe(base);
  });

  it("handles an empty task list", () => {
    expect(deleteTask([], "1")).toEqual([]);
  });
});

describe("toggleTask", () => {
  const base = [
    { id: "1", text: "One", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "2", text: "Two", completed: true, createdAt: "2026-01-02T00:00:00.000Z" }
  ];

  it("marks an active task as completed", () => {
    const result = toggleTask(base, "1");
    expect(result.find((t) => t.id === "1").completed).toBe(true);
    expect(result.find((t) => t.id === "2").completed).toBe(true);
  });

  it("marks a completed task as active", () => {
    const result = toggleTask(base, "2");
    expect(result.find((t) => t.id === "2").completed).toBe(false);
  });

  it("does not mutate the original list or its items", () => {
    const result = toggleTask(base, "1");
    expect(base[0].completed).toBe(false);
    expect(result[0]).not.toBe(base[0]);
    expect(result[1]).toBe(base[1]);
  });

  it("returns a new list even when id is not found", () => {
    const result = toggleTask(base, "missing");
    expect(result).toHaveLength(2);
    expect(result[0].completed).toBe(false);
    expect(result[1].completed).toBe(true);
  });
});

describe("filterTasks", () => {
  const base = [
    { id: "1", text: "Active one", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "2", text: "Done one", completed: true, createdAt: "2026-01-02T00:00:00.000Z" },
    { id: "3", text: "Active two", completed: false, createdAt: "2026-01-03T00:00:00.000Z" }
  ];

  it("returns all tasks for 'all' filter", () => {
    const result = filterTasks(base, "all");
    expect(result).toHaveLength(3);
    expect(result.map((t) => t.id)).toEqual(["1", "2", "3"]);
  });

  it("returns only active tasks for 'active' filter", () => {
    const result = filterTasks(base, "active");
    expect(result).toHaveLength(2);
    expect(result.every((t) => t.completed === false)).toBe(true);
    expect(result.map((t) => t.id)).toEqual(["1", "3"]);
  });

  it("returns only completed tasks for 'completed' filter", () => {
    const result = filterTasks(base, "completed");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
    expect(result[0].completed).toBe(true);
  });

  it("defaults to all when filter is unknown", () => {
    const result = filterTasks(base, "something-else");
    expect(result).toHaveLength(3);
  });

  it("handles an empty task list", () => {
    expect(filterTasks([], "active")).toEqual([]);
    expect(filterTasks([], "completed")).toEqual([]);
    expect(filterTasks([], "all")).toEqual([]);
  });
});

describe("countTotal", () => {
  it("counts total tasks", () => {
    const tasks = [
      { id: "1", text: "A", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "2", text: "B", completed: true, createdAt: "2026-01-01T00:00:00.000Z" }
    ];
    expect(countTotal(tasks)).toBe(2);
  });

  it("returns 0 for an empty list", () => {
    expect(countTotal([])).toBe(0);
  });

  it("returns 0 for non-array input", () => {
    expect(countTotal(null)).toBe(0);
  });
});

describe("countRemaining", () => {
  it("counts only active (remaining) tasks", () => {
    const tasks = [
      { id: "1", text: "A", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "2", text: "B", completed: true, createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "3", text: "C", completed: false, createdAt: "2026-01-01T00:00:00.000Z" }
    ];
    expect(countRemaining(tasks)).toBe(2);
  });

  it("returns 0 for an empty list", () => {
    expect(countRemaining([])).toBe(0);
  });

  it("returns 0 when all tasks are completed", () => {
    const tasks = [{ id: "1", text: "A", completed: true, createdAt: "2026-01-01T00:00:00.000Z" }];
    expect(countRemaining(tasks)).toBe(0);
  });
});

describe("countCompleted", () => {
  it("counts completed tasks", () => {
    const tasks = [
      { id: "1", text: "A", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "2", text: "B", completed: true, createdAt: "2026-01-01T00:00:00.000Z" },
      { id: "3", text: "C", completed: true, createdAt: "2026-01-01T00:00:00.000Z" }
    ];
    expect(countCompleted(tasks)).toBe(2);
  });

  it("returns 0 for an empty list", () => {
    expect(countCompleted([])).toBe(0);
  });
});
