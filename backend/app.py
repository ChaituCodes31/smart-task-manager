from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

DB = 'tasks.db'

def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

@app.before_request
def create_table():
    conn = get_db()
    conn.execute('''CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        completed INTEGER DEFAULT 0
    )''')
    conn.close()

@app.route('/tasks', methods=['GET'])
def get_tasks():
    conn = get_db()
    tasks = conn.execute('SELECT * FROM tasks').fetchall()
    conn.close()
    return jsonify([dict(t) for t in tasks])

@app.route('/add-task', methods=['POST'])
def add_task():
    data = request.json
    conn = get_db()
    conn.execute('INSERT INTO tasks (title) VALUES (?)', (data['title'],))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Task added'})

@app.route('/tasks/<int:id>', methods=['PUT'])
def update_task(id):
    data = request.json
    conn = get_db()
    conn.execute('UPDATE tasks SET completed=? WHERE id=?', (data['completed'], id))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Updated'})

@app.route('/tasks/<int:id>', methods=['DELETE'])
def delete_task(id):
    conn = get_db()
    conn.execute('DELETE FROM tasks WHERE id=?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Deleted'})

@app.route('/ai-suggest', methods=['POST'])
def ai_suggest():
    data = request.json
    text = data['text']

    if 'urgent' in text.lower():
        priority = 'High'
    else:
        priority = 'Medium'

    return jsonify({
        'suggestion': f"Better: {text.capitalize()}",
        'priority': priority
    })
if __name__ == '__main__':
    app.run(debug=True)