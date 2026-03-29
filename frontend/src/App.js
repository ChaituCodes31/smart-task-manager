import { useState, useEffect } from "react";

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [tasks, setTasks] = useState([]);

  // ✅ Load tasks on page load
  useEffect(() => {
    fetch("http://127.0.0.1:5000/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data));
  }, []);

  // ✅ Send + Save + Refresh
  const sendData = async () => {
    // 1. AI Suggest
    const res = await fetch("http://127.0.0.1:5000/ai-suggest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    setResult(data);

    // 2. Save Task
    await fetch("http://127.0.0.1:5000/add-task", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: text }),
    });

    // 3. Refresh tasks
    fetch("http://127.0.0.1:5000/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data));

    setText("");
  };

  // ✅ Delete Task
  const deleteTask = async (id) => {
    await fetch(`http://127.0.0.1:5000/tasks/${id}`, {
      method: "DELETE",
    });

    // refresh after delete
    fetch("http://127.0.0.1:5000/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data));
  };
  const toggleTask = async (id, completed) => {
    await fetch(`http://127.0.0.1:5000/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ completed }),
    });

    // refresh tasks
    fetch("http://127.0.0.1:5000/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data));
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Smart Task Manager</h2>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter task..."
      />

      <button onClick={sendData}>Send</button>

      {/* AI Result */}
      {result && (
        <div>
          <p>Suggestion: {result.suggestion}</p>
          <p>Priority: {result.priority}</p>
        </div>
      )}

      {/* Task List */}
      <h3>Tasks:</h3>
      {tasks.map((task) => (
        <div key={task.id}>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => toggleTask(task.id, !task.completed)}
          />

          <span
            style={{
              textDecoration: task.completed ? "line-through" : "none",
              marginRight: "10px",
            }}
          >
            {task.title}
          </span>

          <button onClick={() => deleteTask(task.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default App;
