const express = require('express');
const { query } = require('../config/db');
const { isAuthenticated } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createTaskSchema, updateTaskSchema } = require('../validators/task.validator');

const router = express.Router();

// All task routes require authentication
router.use(isAuthenticated);

/**
 * GET /api/tasks
 * List tasks with optional filters: team_id, assigned_to, status, priority, search.
 */
router.get('/', async (req, res) => {
  try {
    const { team_id, assigned_to, status, priority, search } = req.query;

    let sql = `
      SELECT t.*, 
             u_assigned.username AS assigned_to_username,
             u_created.username AS created_by_username,
             tm.name AS team_name
      FROM tasks t
      JOIN teams tm ON t.team_id = tm.id
      JOIN team_members tmem ON tm.id = tmem.team_id AND tmem.user_id = $1
      LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
      LEFT JOIN users u_created ON t.created_by = u_created.id
      WHERE 1=1
    `;

    const params = [req.user.id];
    let paramIdx = 2;

    if (team_id) {
      sql += ` AND t.team_id = $${paramIdx++}`;
      params.push(team_id);
    }

    if (assigned_to) {
      sql += ` AND t.assigned_to = $${paramIdx++}`;
      params.push(assigned_to);
    }

    if (status) {
      sql += ` AND t.status = $${paramIdx++}`;
      params.push(status);
    }

    if (priority) {
      sql += ` AND t.priority = $${paramIdx++}`;
      params.push(priority);
    }

    if (search) {
      sql += ` AND (t.title ILIKE $${paramIdx} OR t.description ILIKE $${paramIdx})`;
      params.push(`%${search}%`);
      paramIdx++;
    }

    sql += ' ORDER BY t.created_at DESC';

    const result = await query(sql, params);

    res.json({ tasks: result.rows });
  } catch (err) {
    console.error('List tasks error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * GET /api/tasks/reminders
 * Get tasks due within the next 48 hours for the current user.
 */
router.get('/reminders', async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*, tm.name AS team_name
       FROM tasks t
       JOIN teams tm ON t.team_id = tm.id
       JOIN team_members tmem ON tm.id = tmem.team_id AND tmem.user_id = $1
       WHERE t.due_date IS NOT NULL
         AND t.due_date <= NOW() + INTERVAL '48 hours'
         AND t.due_date >= NOW()
         AND t.status != 'done'
         AND (t.assigned_to = $1 OR t.created_by = $1)
       ORDER BY t.due_date ASC`,
      [req.user.id]
    );

    res.json({ reminders: result.rows });
  } catch (err) {
    console.error('Reminders error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/tasks
 * Create a new task within a team.
 */
router.post('/', validate(createTaskSchema), async (req, res) => {
  try {
    const { title, description, status, priority, due_date, team_id, assigned_to } = req.body;

    // Verify user is a member of the team
    const memberCheck = await query(
      'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
      [team_id, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'You are not a member of this team.' });
    }

    // If assigning to someone, verify they are a team member
    if (assigned_to) {
      const assigneeCheck = await query(
        'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
        [team_id, assigned_to]
      );

      if (assigneeCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Assignee is not a member of this team.' });
      }
    }

    const result = await query(
      `INSERT INTO tasks (title, description, status, priority, due_date, team_id, assigned_to, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, description || null, status || 'todo', priority || 'medium', due_date || null, team_id, assigned_to || null, req.user.id]
    );

    const task = result.rows[0];

    // Fetch additional details
    const enriched = await query(
      `SELECT t.*,
              u_assigned.username AS assigned_to_username,
              u_created.username AS created_by_username,
              tm.name AS team_name
       FROM tasks t
       JOIN teams tm ON t.team_id = tm.id
       LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
       LEFT JOIN users u_created ON t.created_by = u_created.id
       WHERE t.id = $1`,
      [task.id]
    );

    res.status(201).json({ task: enriched.rows[0] });
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * GET /api/tasks/:id
 * Get a single task by ID.
 */
router.get('/:id', async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*,
              u_assigned.username AS assigned_to_username,
              u_created.username AS created_by_username,
              tm.name AS team_name
       FROM tasks t
       JOIN teams tm ON t.team_id = tm.id
       JOIN team_members tmem ON tm.id = tmem.team_id AND tmem.user_id = $2
       LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
       LEFT JOIN users u_created ON t.created_by = u_created.id
       WHERE t.id = $1`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found or access denied.' });
    }

    res.json({ task: result.rows[0] });
  } catch (err) {
    console.error('Get task error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * PUT /api/tasks/:id
 * Update a task.
 */
router.put('/:id', validate(updateTaskSchema), async (req, res) => {
  try {
    // Verify user has access to this task's team
    const taskCheck = await query(
      `SELECT t.team_id FROM tasks t
       JOIN team_members tmem ON t.team_id = tmem.team_id AND tmem.user_id = $2
       WHERE t.id = $1`,
      [req.params.id, req.user.id]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found or access denied.' });
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'due_date', 'assigned_to'];
    const fields = [];
    const values = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        fields.push(`${field} = $${idx++}`);
        values.push(req.body[field]);
      }
    }

    // Always update updated_at
    fields.push(`updated_at = NOW()`);

    values.push(req.params.id);

    const result = await query(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    // Fetch enriched data
    const enriched = await query(
      `SELECT t.*,
              u_assigned.username AS assigned_to_username,
              u_created.username AS created_by_username,
              tm.name AS team_name
       FROM tasks t
       JOIN teams tm ON t.team_id = tm.id
       LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
       LEFT JOIN users u_created ON t.created_by = u_created.id
       WHERE t.id = $1`,
      [req.params.id]
    );

    res.json({ task: enriched.rows[0] });
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete a task.
 */
router.delete('/:id', async (req, res) => {
  try {
    // Verify user has access
    const taskCheck = await query(
      `SELECT t.id, t.created_by, tmem.role FROM tasks t
       JOIN team_members tmem ON t.team_id = tmem.team_id AND tmem.user_id = $2
       WHERE t.id = $1`,
      [req.params.id, req.user.id]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found or access denied.' });
    }

    await query('DELETE FROM tasks WHERE id = $1', [req.params.id]);

    res.json({ message: 'Task deleted successfully.' });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
