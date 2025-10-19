require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Redis } = require('@upstash/redis');

const app = express();
const port = process.env.PORT || 3000;

// Initialize Redis client with fallback
let redis;
try {
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
  console.log('Redis client initialized successfully');
} catch (error) {
  console.warn('Redis connection failed, using in-memory storage:', error.message);
  // Fallback to in-memory storage
  redis = {
    data: {},
    async get(key) {
      return this.data[key] || null;
    },
    async set(key, value) {
      this.data[key] = value;
      return 'OK';
    }
  };
}

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Simple authentication middleware (for demo purposes)
const authenticateUser = (req, res, next) => {
  const userId = req.headers['user-id'] || 'demo-user';
  req.userId = userId;
  next();
};

// Helper function to generate unique IDs
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// Authentication routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Simple demo authentication (in production, use proper auth)
    if (username === 'demo' && password === 'demo123') {
      const userId = 'demo-user';
      res.json({ 
        success: true, 
        userId, 
        message: 'Login successful' 
      });
    } else {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Finance routes
app.post('/api/finance/add', authenticateUser, async (req, res) => {
  try {
    const { type, amount, category, note, date } = req.body;
    const userId = req.userId;
    console.log('Adding finance record:', { type, amount, category, note, date, userId });
    
    const record = { id: generateId(), type, amount, category, note, date: date || new Date().toISOString() };
    
    const key = `finance:${userId}`;
    const records = await redis.get(key) || [];
    records.push(record);
    await redis.set(key, records);
    
    console.log('Finance record added successfully:', record);
    res.json(record);
  } catch (error) {
    console.error('Error adding finance record:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/finance/list', authenticateUser, async (req, res) => {
  try {
    const userId = req.userId;
    console.log('Fetching finance records for user:', userId);
    
    const records = await redis.get(`finance:${userId}`) || [];
    console.log('Found finance records:', records.length);
    
    res.json(records);
  } catch (error) {
    console.error('Error fetching finance records:', error);
    // Return empty array instead of 500 error
    res.json([]);
  }
});

app.put('/api/finance/update/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { type, amount, category, note, date } = req.body;
    const userId = req.userId;
    
    const key = `finance:${userId}`;
    const records = await redis.get(key) || [];
    const recordIndex = records.findIndex(record => record.id === id);
    
    if (recordIndex === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }
    
    records[recordIndex] = { ...records[recordIndex], type, amount, category, note, date };
    await redis.set(key, records);
    
    res.json(records[recordIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/finance/delete/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    const key = `finance:${userId}`;
    const records = await redis.get(key) || [];
    const filteredRecords = records.filter(record => record.id !== id);
    
    if (records.length === filteredRecords.length) {
      return res.status(404).json({ error: 'Record not found' });
    }
    
    await redis.set(key, filteredRecords);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tasks routes
app.post('/api/tasks/add', authenticateUser, async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    const userId = req.userId;
    console.log('Adding task:', { title, description, completed, userId });
    
    const task = { id: generateId(), title, description, completed: completed || false, createdAt: new Date().toISOString() };
    
    const key = `tasks:${userId}`;
    const tasks = await redis.get(key) || [];
    tasks.push(task);
    await redis.set(key, tasks);
    
    console.log('Task added successfully:', task);
    res.json(task);
  } catch (error) {
    console.error('Error adding task:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/tasks/list', authenticateUser, async (req, res) => {
  try {
    const userId = req.userId;
    console.log('Fetching tasks for user:', userId);
    
    const tasks = await redis.get(`tasks:${userId}`) || [];
    console.log('Found tasks:', tasks.length);
    
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    // Return empty array instead of 500 error
    res.json([]);
  }
});

app.put('/api/tasks/update/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed } = req.body;
    const userId = req.userId;
    
    const key = `tasks:${userId}`;
    const tasks = await redis.get(key) || [];
    const taskIndex = tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    tasks[taskIndex] = { ...tasks[taskIndex], title, description, completed };
    await redis.set(key, tasks);
    
    res.json(tasks[taskIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/tasks/delete/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    const key = `tasks:${userId}`;
    const tasks = await redis.get(key) || [];
    const filteredTasks = tasks.filter(task => task.id !== id);
    
    if (tasks.length === filteredTasks.length) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    await redis.set(key, filteredTasks);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Notes routes
app.post('/api/notes/add', authenticateUser, async (req, res) => {
  try {
    const { title, content, date } = req.body;
    const userId = req.userId;
    console.log('Adding note:', { title, content, date, userId });
    
    const note = { id: generateId(), title, content, date: date || new Date().toISOString() };
    
    const key = `notes:${userId}`;
    const notes = await redis.get(key) || [];
    notes.push(note);
    await redis.set(key, notes);
    
    console.log('Note added successfully:', note);
    res.json(note);
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/notes/list', authenticateUser, async (req, res) => {
  try {
    const userId = req.userId;
    console.log('Fetching notes for user:', userId);
    
    const notes = await redis.get(`notes:${userId}`) || [];
    console.log('Found notes:', notes.length);
    
    res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    // Return empty array instead of 500 error
    res.json([]);
  }
});

app.put('/api/notes/update/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, date } = req.body;
    const userId = req.userId;
    
    const key = `notes:${userId}`;
    const notes = await redis.get(key) || [];
    const noteIndex = notes.findIndex(note => note.id === id);
    
    if (noteIndex === -1) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    notes[noteIndex] = { ...notes[noteIndex], title, content, date };
    await redis.set(key, notes);
    
    res.json(notes[noteIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notes/delete/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    const key = `notes:${userId}`;
    const notes = await redis.get(key) || [];
    const filteredNotes = notes.filter(note => note.id !== id);
    
    if (notes.length === filteredNotes.length) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    await redis.set(key, filteredNotes);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Growth routes
app.post('/api/growth/add', authenticateUser, async (req, res) => {
  try {
    const { goal, progress, date } = req.body;
    const userId = req.userId;
    const entry = { id: generateId(), goal, progress, date: date || new Date().toISOString() };
    
    const key = `growth:${userId}`;
    const entries = await redis.get(key) || [];
    entries.push(entry);
    await redis.set(key, entries);
    
    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/growth/list', authenticateUser, async (req, res) => {
  try {
    const userId = req.userId;
    const entries = await redis.get(`growth:${userId}`) || [];
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Dashboard summary route
app.get('/api/dashboard/summary', authenticateUser, async (req, res) => {
  try {
    const userId = req.userId;
    
    // Get all data with fallback
    const [financeRecords, tasks, notes] = await Promise.all([
      redis.get(`finance:${userId}`).catch(() => []),
      redis.get(`tasks:${userId}`).catch(() => []),
      redis.get(`notes:${userId}`).catch(() => [])
    ]);
    
    // Calculate finance summary
    const today = new Date().toISOString().split('T')[0];
    const todayFinance = (financeRecords || []).filter(record => 
      record.date && record.date.split('T')[0] === today
    );
    
    const totalIncome = todayFinance
      .filter(record => record.type === 'income')
      .reduce((sum, record) => sum + parseFloat(record.amount || 0), 0);
    
    const totalExpense = todayFinance
      .filter(record => record.type === 'expense')
      .reduce((sum, record) => sum + parseFloat(record.amount || 0), 0);
    
    const netAmount = totalIncome - totalExpense;
    
    // Calculate tasks summary
    const completedTasks = (tasks || []).filter(task => task.completed).length;
    const totalTasks = (tasks || []).length;
    
    // Get recent notes
    const recentNotes = (notes || [])
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 3);
    
    res.json({
      finance: {
        totalIncome,
        totalExpense,
        netAmount,
        todayRecords: todayFinance.length
      },
      tasks: {
        completed: completedTasks,
        total: totalTasks,
        completionRate: totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0
      },
      notes: {
        total: (notes || []).length,
        recent: recentNotes
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    // Return default summary instead of 500 error
    res.json({
      finance: {
        totalIncome: 0,
        totalExpense: 0,
        netAmount: 0,
        todayRecords: 0
      },
      tasks: {
        completed: 0,
        total: 0,
        completionRate: 0
      },
      notes: {
        total: 0,
        recent: []
      }
    });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
