import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let ready;
function setupDatabase() {
  if (!ready) {
    ready = env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)"
    ).run();
  }
  return ready;
}

app.get("/api/items", async (req, res) => {
  await setupDatabase();
  const { results } = await env.DB.prepare("SELECT id, title, done FROM items ORDER BY id").all();
  res.json(results);
});

app.post("/api/items", async (req, res) => {
  const title = (req.body.title || "").trim();
  if (title === "") {
    res.status(400).json({ error: "title is required" });
    return;
  }

  await setupDatabase();
  const item = await env.DB.prepare(
    "INSERT INTO items (title) VALUES (?) RETURNING id, title, done"
  ).bind(title).first();
  res.status(201).json(item);
});

app.put("/api/items/:id", async (req, res) => {
  await setupDatabase();
  const id = Number(req.params.id);
  const current = await env.DB.prepare("SELECT id, title, done FROM items WHERE id = ?").bind(id).first();
  if (!current) {
    res.status(404).json({ error: "not found" });
    return;
  }

  const title = req.body.title !== undefined ? req.body.title.trim() : current.title;
  const done = req.body.done !== undefined ? (req.body.done ? 1 : 0) : current.done;
  const item = await env.DB.prepare(
    "UPDATE items SET title = ?, done = ? WHERE id = ? RETURNING id, title, done"
  ).bind(title, done, id).first();
  res.json(item);
});

app.delete("/api/items/:id", async (req, res) => {
  await setupDatabase();
  const result = await env.DB.prepare("DELETE FROM items WHERE id = ?")
    .bind(Number(req.params.id))
    .run();
  if (result.meta.changes === 0) {
    res.status(404).json({ error: "not found" });
    return;
  }
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
