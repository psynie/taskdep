import { useState, useEffect } from "react";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [deps, setDeps] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("task-board");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("task-board", JSON.stringify(tasks));
  }, [tasks]);

  const notify = t => setMsg(t);

  const addTask = e => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return notify("Enter title");
    if (tasks.some(t => t.title.toLowerCase() === name.toLowerCase())) return notify("Duplicate task");
    const id = Date.now().toString();
    const newTask = { id, title: name, deps, done: false };
    const check = [...tasks, newTask];
    if (checkCycle(check)) return notify("Circular dependency");
    setTasks(check);
    setTitle("");
    setDeps([]);
    notify("Task added");
  };

  const checkCycle = arr => {
    const map = {};
    arr.forEach(t => (map[t.id] = t.deps));
    const seen = {}, stack = {};
    const dfs = n => {
      if (stack[n]) return true;
      if (seen[n]) return false;
      seen[n] = stack[n] = true;
      for (const v of map[n]) if (dfs(v)) return true;
      stack[n] = false;
      return false;
    };
    return arr.some(t => dfs(t.id));
  };

  const toggleDone = id => {
    const t = tasks.find(x => x.id === id);
    if (!t.done) {
      const blockers = t.deps.map(d => tasks.find(x => x.id === d)).filter(x => !x.done);
      if (blockers.length) return notify("Blocked by: " + blockers.map(b => b.title).join(", "));
      setTasks(tasks.map(x => x.id === id ? { ...x, done: true } : x));
      notify("Marked done");
    } else {
      const dependents = getDependents(id);
      setTasks(tasks.map(x => dependents.includes(x.id) || x.id === id ? { ...x, done: false } : x));
      notify("Reverted");
    }
  };

  const getDependents = id => {
    const map = {};
    tasks.forEach(t => t.deps.forEach(d => {
      if (!map[d]) map[d] = [];
      map[d].push(t.id);
    }));
    const out = [], stack = [id];
    while (stack.length) {
      const cur = stack.pop();
      (map[cur] || []).forEach(v => {
        if (!out.includes(v)) {
          out.push(v);
          stack.push(v);
        }
      });
    }
    return out;
  };

  const delTask = id => {
    const used = tasks.filter(t => t.deps.includes(id));
    if (used.length) return notify("Required by: " + used.map(u => u.title).join(", "));
    setTasks(tasks.filter(t => t.id !== id));
    notify("Deleted");
  };

  return (
    <div style={{ width: 600, margin: "20px auto", fontFamily: "sans-serif" }}>
      <h2>Task Board</h2>

      <form onSubmit={addTask} style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" style={{ flex: 1 }} />
        <button>Add</button>
      </form>

      <div style={{ marginBottom: 6, fontSize: 14 }}>Select dependencies</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {tasks.map(t => (
          <label key={t.id} style={{ fontSize: 13 }}>
            <input
              type="checkbox"
              checked={deps.includes(t.id)}
              onChange={() => setDeps(p => p.includes(t.id) ? p.filter(x => x !== t.id) : [...p, t.id])}
            />
            {" "}{t.title}
          </label>
        ))}
      </div>

      <div style={{ color: "crimson", height: 20, fontSize: 13 }}>{msg}</div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {tasks.map(t => (
          <li key={t.id} style={{ borderBottom: "1px solid #ddd", padding: "8px 0", display: "flex", justifyContent: "space-between" }}>
            <div>
              <b>{t.title}</b> <span style={{ color: t.done ? "green" : "gray" }}>({t.done ? "done" : "pending"})</span>
              <div style={{ fontSize: 12, color: "#555" }}>
                deps: {t.deps.length ? t.deps.map(d => tasks.find(x => x.id === d)?.title).join(", ") : "none"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              <button onClick={() => toggleDone(t.id)}>{t.done ? "Undo" : "Done"}</button>
              <button onClick={() => delTask(t.id)}>Del</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
