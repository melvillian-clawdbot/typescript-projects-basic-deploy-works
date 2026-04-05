import express from 'express';

const app = express();
const PORT = parseInt(process.env.PORT || '80', 10);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const layout = (body: string) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HTMX App</title>
  <script src="https://unpkg.com/htmx.org@2.0.4"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, sans-serif; max-width: 600px; margin: 2rem auto; padding: 0 1rem; color: #1a1a1a; }
    h1 { margin-bottom: 1.5rem; }
    .card { border: 1px solid #ddd; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; }
    form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    input { flex: 1; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; font-size: 1rem; }
    button { padding: 0.5rem 1rem; background: #2563eb; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; }
    button:hover { background: #1d4ed8; }
    ul { list-style: none; }
    li { padding: 0.5rem 0; border-bottom: 1px solid #eee; }
    .htmx-indicator { display: none; }
    .htmx-request .htmx-indicator { display: inline; }
  </style>
</head>
<body>
  ${body}
</body>
</html>`;

const todos: string[] = [];

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (_req, res) => {
  res.send(
    layout(`
    <h1>HTMX Todo App</h1>
    <div class="card">
      <form hx-post="/todos" hx-target="#todo-list" hx-swap="innerHTML" hx-on::after-request="this.reset()">
        <input type="text" name="item" placeholder="Add a todo..." required>
        <button type="submit">Add</button>
      </form>
      <ul id="todo-list">
        ${renderTodos()}
      </ul>
    </div>
  `),
  );
});

app.post('/todos', (req, res) => {
  const item = req.body.item as string;
  if (item?.trim()) {
    todos.push(item.trim());
  }
  res.send(renderTodos());
});

app.delete('/todos/:index', (req, res) => {
  const index = parseInt(req.params.index, 10);
  if (index >= 0 && index < todos.length) {
    todos.splice(index, 1);
  }
  res.send(renderTodos());
});

function renderTodos(): string {
  if (todos.length === 0) {
    return '<li>No todos yet.</li>';
  }
  return todos
    .map(
      (todo, i) =>
        `<li>${escapeHtml(todo)} <button hx-delete="/todos/${i}" hx-target="#todo-list" hx-swap="innerHTML" style="background:#dc2626;padding:0.25rem 0.5rem;font-size:0.85rem;">✕</button></li>`,
    )
    .join('');
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Web server listening on http://localhost:${PORT}`);
});
