const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());

app.post('/users', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const query = `
      INSERT INTO users (name, email, password) 
      VALUES ($1, $2, $3) 
      RETURNING id, name, email, created_at;
    `;
    const values = [name, email, password];
    const result = await pool.query(query, values);
    
    return res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = app;