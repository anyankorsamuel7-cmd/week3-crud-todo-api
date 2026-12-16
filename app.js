require("dotenv").config()

const express = require('express');

const app = express();

app.use(express.json()); // Parse JSON bodies

//initial todo data
let todos = [
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Build CRUD API', completed: false },
];

// Generate the next available ID
const generateId = () => {
    return todos.length > 0
        ? Math.max(...todos.map(todo => todo.id)) + 1
        : 1;
};

//1. GET All – Read
app.get('/todos', (req, res) => {
  res.status(200).json(todos); // Send array as JSON
});

//2. Get active todos
app.get('/todos/active', (req, res) => {
  const activeTodos = todos.filter(todo => !todo.completed);
  res.status(200).json(activeTodos);
});

//3. Get single todo by id 
app.get('/todos/:id',(req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0){
    return res.status(400).json({message: 'Invalid todo ID'});
  }
  const todo = todos.find(todo => todo.id === id);
  if (!todo){
    return res.status(404).json({message : 'Todo not found'});
  }
  res.status(200).json(todo);
});

//4. POST New – Create
app.post('/todos', (req, res) => {
  const { task } = req.body || {};

    // Validation: task is required
    if (typeof task !== 'string' || task.trim() === '') {
        return res.status(400).json({
            message: 'Validation error: task field is required.'
        });
    }

    const newTodo = { id: generateId(), task: task.trim(), completed: false};
    todos.push(newTodo);
    res.status(201).json(newTodo);
});

//5. PATCH Update – Partial
app.patch('/todos/:id', (req, res) => {
  const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({message: 'Invalid todo ID' });
    }
    const todo = todos.find(todo => todo.id === id);

    if (!todo) {
        return res.status(404).json({message: 'Todo not found'});
    }
    const { task, completed } = req.body || {};
    if (task === undefined && completed === undefined) {
        return res.status(400).json({message: 'Provide task or completed to update.'});
      }

    if ( task !== undefined && (typeof task !== 'string' || task.trim() === '')) {
        return res.status(400).json({message: 'Task must be a non-empty string.'});
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        return res.status(400).json({ message: 'Completed must be true or false.'});
    }

    if (task !== undefined) { todo.task = task.trim();
    }

    if (completed !== undefined) { todo.completed = completed;
    }
    res.status(200).json(todo);
});

//6. DELETE Remove
app.delete('/todos/:id', (req, res) => {
  const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({message: 'Invalid todo ID'});
    }
    const initialLength = todos.length;
    todos = todos.filter(todo => todo.id !== id);

    if (todos.length === initialLength) {
        return res.status(404).json({message: 'Todo not found'});
    }
    res.status(204).send();
});

app.get('/todos/completed', (req, res) => {
  const completed = todos.filter((t) => t.completed);
  res.json(completed); // Custom Read!
});

//7. Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

//8. Handling errors
app.use((err, req, res, next) => {
   console.error(err);
    if (res.headersSent) {
        return next(err);
    }
    res.status(500).json({message: 'Internal server error'});
});

//9. start server
const PORT = process.env.PORT
app.listen(PORT, () => console.log(`Server on port ${PORT}`));