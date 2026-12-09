class TaskStore {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }

  reset() {
    this.tasks = [];
    this.nextId = 1;
  }

  list() {
    return this.tasks;
  }

  getById(id) {
    return this.tasks.find((t) => t.id === id) || null;
  }

  create({ title, priority = "medium", status = "open" }) {
    const task = {
      id: this.nextId++,
      title: title.trim(),
      priority,
      status,
      createdAt: new Date().toISOString()
    };
    this.tasks.push(task);
    return task;
  }

  updateStatus(id, status) {
    const task = this.getById(id);
    if (!task) return null;
    task.status = status;
    return task;
  }

  remove(id) {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    this.tasks.splice(idx, 1);
    return true;
  }
}

module.exports = { TaskStore };