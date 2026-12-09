const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { createApp } = require("../src/app");
const { TaskStore } = require("../src/db");

function request(server, method, path, body) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: addr.port,
        path,
        method,
        headers: payload
          ? {
              "Content-Type": "application/json",
              "Content-Length": Buffer.byteLength(payload)
            }
          : {}
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            json: raw ? JSON.parse(raw) : null
          });
        });
      }
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test("GET /health returns ok", async () => {
  const app = createApp(new TaskStore());
  const server = app.listen(0);
  try {
    const res = await request(server, "GET", "/health");
    assert.equal(res.status, 200);
    assert.equal(res.json.status, "ok");
  } finally {
    server.close();
  }
});

test("POST, GET, PATCH, and DELETE task lifecycle", async () => {
  const app = createApp(new TaskStore());
  const server = app.listen(0);
  try {
    const created = await request(server, "POST", "/api/tasks", {
      title: "Configure CI pipeline",
      priority: "high"
    });
    assert.equal(created.status, 201);
    const id = created.json.data.id;

    const listRes = await request(server, "GET", "/api/tasks");
    assert.equal(listRes.status, 200);
    assert.equal(listRes.json.data.length, 1);

    const patchRes = await request(server, "PATCH", `/api/tasks/${id}/status`, {
      status: "done"
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.json.data.status, "done");

    const delRes = await request(server, "DELETE", `/api/tasks/${id}`);
    assert.equal(delRes.status, 204);
  } finally {
    server.close();
  }
});

test("POST /api/tasks rejects short title with 400", async () => {
  const app = createApp(new TaskStore());
  const server = app.listen(0);
  try {
    const res = await request(server, "POST", "/api/tasks", { title: "a" });
    assert.equal(res.status, 400);
  } finally {
    server.close();
  }
});