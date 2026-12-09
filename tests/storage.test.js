import { describe, it, expect, beforeEach } from "vitest";
import { loadTasks, saveTasks, clearTasks, STORAGE_KEY } from "../src/js/storage.js";

function createMockStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    // helper for assertions
    _dump() {
      return Object.fromEntries(store.entries());
    }
  };
}

const sampleTasks = [
  { id: "1", text: "First", completed: false, createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "2", text: "Second", completed: true, createdAt: "2026-01-02T00:00:00.000Z" }
];

describe("saveTasks", () => {
  it("saves tasks to storage as JSON", () => {
    const storage = createMockStorage();
    const result = saveTasks(sampleTasks, storage);
    expect(result).toBe(true);
    const raw = storage.getItem(STORAGE_KEY);
    expect(raw).toBe(JSON.stringify(sampleTasks));
  });

  it("uses a custom key when provided", () => {
    const storage = createMockStorage();
    saveTasks(sampleTasks, storage, "custom.key");
    expect(storage.getItem("custom.key")).toBe(JSON.stringify(sampleTasks));
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("filters out invalid task entries before saving", () => {
    const storage = createMockStorage();
    const mixed = [
      sampleTasks[0],
      { bad: true },
      null,
      sampleTasks[1],
      "oops"
    ];
    saveTasks(mixed, storage);
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    expect(saved).toHaveLength(2);
    expect(saved[0].id).toBe("1");
    expect(saved[1].id).toBe("2");
  });

  it("returns false when storage is not available", () => {
    expect(saveTasks(sampleTasks, null)).toBe(false);
  });

  it("returns false when storage.setItem throws", () => {
    const storage = {
      setItem() {
        throw new Error("quota exceeded");
      }
    };
    expect(saveTasks(sampleTasks, storage)).toBe(false);
  });
});

describe("loadTasks", () => {
  it("loads and returns valid tasks from storage", () => {
    const storage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(sampleTasks)
    });
    const loaded = loadTasks(storage);
    expect(loaded).toEqual(sampleTasks);
  });

  it("returns an empty array when storage is empty", () => {
    const storage = createMockStorage();
    expect(loadTasks(storage)).toEqual([]);
  });

  it("returns an empty array when storage is not available", () => {
    expect(loadTasks(null)).toEqual([]);
  });

  it("returns an empty array when data is invalid JSON", () => {
    const storage = createMockStorage({ [STORAGE_KEY]: "{not-json" });
    expect(loadTasks(storage)).toEqual([]);
  });

  it("returns an empty array when data is not an array", () => {
    const storage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify({ id: "1", text: "oops" })
    });
    expect(loadTasks(storage)).toEqual([]);
  });

  it("filters out invalid entries from stored arrays", () => {
    const mixed = [
      sampleTasks[0],
      { id: 123, text: "bad id type", completed: false, createdAt: "x" },
      { id: "x", text: "missing completed", createdAt: "x" },
      sampleTasks[1]
    ];
    const storage = createMockStorage({ [STORAGE_KEY]: JSON.stringify(mixed) });
    const loaded = loadTasks(storage);
    expect(loaded).toHaveLength(2);
    expect(loaded.map((t) => t.id)).toEqual(["1", "2"]);
  });

  it("uses a custom key when provided", () => {
    const storage = createMockStorage({
      "custom.key": JSON.stringify(sampleTasks)
    });
    expect(loadTasks(storage, "custom.key")).toEqual(sampleTasks);
    expect(loadTasks(storage, STORAGE_KEY)).toEqual([]);
  });
});

describe("clearTasks", () => {
  it("removes tasks from storage", () => {
    const storage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(sampleTasks)
    });
    clearTasks(storage);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("does nothing when storage is not available", () => {
    expect(() => clearTasks(null)).not.toThrow();
  });
});

describe("saveTasks + loadTasks integration", () => {
  it("round-trips tasks correctly", () => {
    const storage = createMockStorage();
    saveTasks(sampleTasks, storage);
    const loaded = loadTasks(storage);
    expect(loaded).toEqual(sampleTasks);
  });

  it("overwrites previous data on save", () => {
    const storage = createMockStorage();
    saveTasks(sampleTasks, storage);
    const updated = [sampleTasks[0]];
    saveTasks(updated, storage);
    expect(loadTasks(storage)).toEqual(updated);
  });

  it("returns empty list after clear", () => {
    const storage = createMockStorage();
    saveTasks(sampleTasks, storage);
    clearTasks(storage);
    expect(loadTasks(storage)).toEqual([]);
  });
});
