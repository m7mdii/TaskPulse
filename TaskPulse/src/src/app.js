const express = require("express");
const { TaskStore } = require("./db");

const VALID_PRIORITIES = new Set(["low", "medium", "high"]);
const VALID_STATUSES = new Set(["open", "in_progress", "done"]);

function createApp(store = new TaskStore()) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", service: "taskpulse" });
  });

  app.get("/api/tasks", (_req, res) => {
    res.status(200).json({ data: store.list() });
  });

  app.post("/api/tasks", (req, res) => {
    const { title, priority = "medium", status = "open" } = req.body || {};

    if (typeof title !== "string" || title.trim().length < 2) {
      return res.status(400).json({ error: "Title must be at least 2 characters" });
    }
    if (!VALID_PRIORITIES.has(priority)) {
      return res.status(400).json({ error: "Invalid priority value" });
    }
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const created = store.create({ title, priority, status });
    return res.status(201).json({ data: created });
  });

  app.patch("/api/tasks/:id/status", (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid task ID" });
    }
    if (!VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const updated = store.updateStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: "Task not found" });
    }
    return res.status(200).json({ data: updated });
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid task ID" });
    }
    const deleted = store.remove(id);
    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }
    return res.status(204).send();
  });

  return app;
}

module.exports = { createApp };