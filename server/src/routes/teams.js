const express = require('express');
const { query } = require('../config/db');
const { isAuthenticated } = require('../middleware/auth');
const { requireTeamRole } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const {
  createTeamSchema,
  updateTeamSchema,
  addMemberSchema,
  inviteMemberSchema,
} = require('../validators/team.validator');

const router = express.Router();

// All team routes require authentication
router.use(isAuthenticated);

/**
 * GET /api/teams
 * List all teams the current user belongs to.
 */
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT t.*, tm.role AS user_role,
              (SELECT COUNT(*) FROM team_members WHERE team_id = t.id) AS member_count,
              (SELECT COUNT(*) FROM tasks WHERE team_id = t.id) AS task_count
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1
       ORDER BY t.created_at DESC`,
      [req.user.id]
    );

    res.json({ teams: result.rows });
  } catch (err) {
    console.error('List teams error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/teams
 * Create a new team. The creator becomes the owner.
 */
router.post('/', validate(createTeamSchema), async (req, res) => {
  try {
    const { name, description } = req.body;

    // Create the team
    const teamResult = await query(
      'INSERT INTO teams (name, description, created_by) VALUES ($1, $2, $3) RETURNING *',
      [name, description || null, req.user.id]
    );

    const team = teamResult.rows[0];

    // Add creator as owner
    await query(
      'INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3)',
      [team.id, req.user.id, 'owner']
    );

    res.status(201).json({ team: { ...team, user_role: 'owner', member_count: 1, task_count: 0 } });
  } catch (err) {
    console.error('Create team error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * GET /api/teams/:id
 * Get team details including members.
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verify user is a member
    const memberCheck = await query(
      'SELECT role FROM team_members WHERE team_id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'You are not a member of this team.' });
    }

    // Get team details
    const teamResult = await query('SELECT * FROM teams WHERE id = $1', [id]);

    if (teamResult.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    // Get members
    const membersResult = await query(
      `SELECT u.id, u.username, u.email, tm.role, tm.joined_at
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1
       ORDER BY tm.role ASC, tm.joined_at ASC`,
      [id]
    );

    res.json({
      team: {
        ...teamResult.rows[0],
        user_role: memberCheck.rows[0].role,
        members: membersResult.rows,
      },
    });
  } catch (err) {
    console.error('Get team error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * PUT /api/teams/:id
 * Update team details. Requires owner or admin role.
 */
router.put('/:id', validate(updateTeamSchema), requireTeamRole('owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const fields = [];
    const values = [];
    let idx = 1;

    if (name !== undefined) {
      fields.push(`name = $${idx++}`);
      values.push(name);
    }
    if (description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(description);
    }

    values.push(id);

    const result = await query(
      `UPDATE teams SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    res.json({ team: result.rows[0] });
  } catch (err) {
    console.error('Update team error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * DELETE /api/teams/:id
 * Delete a team. Requires owner role.
 */
router.delete('/:id', requireTeamRole('owner'), async (req, res) => {
  try {
    const result = await query('DELETE FROM teams WHERE id = $1 RETURNING id', [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    res.json({ message: 'Team deleted successfully.' });
  } catch (err) {
    console.error('Delete team error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/teams/:id/members
 * Add a member to the team by their email.
 */
router.post('/:id/members', validate(addMemberSchema), requireTeamRole('owner', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role } = req.body;

    // Find the user by email
    const userResult = await query(
      'SELECT id, username, email FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'No user found with that email address.' });
    }

    const targetUser = userResult.rows[0];

    // Check if already a member
    const existingMember = await query(
      'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
      [id, targetUser.id]
    );

    if (existingMember.rows.length > 0) {
      return res.status(409).json({ error: 'User is already a member of this team.' });
    }

    // Add member
    await query(
      'INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3)',
      [id, targetUser.id, role || 'member']
    );

    res.status(201).json({
      member: { ...targetUser, role: role || 'member' },
      message: `${targetUser.username} has been added to the team.`,
    });
  } catch (err) {
    console.error('Add member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * DELETE /api/teams/:id/members/:userId
 * Remove a member from the team. Owners cannot be removed.
 */
router.delete('/:id/members/:userId', requireTeamRole('owner', 'admin'), async (req, res) => {
  try {
    const { id, userId } = req.params;

    // Prevent removing the owner
    const targetMember = await query(
      'SELECT role FROM team_members WHERE team_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (targetMember.rows.length === 0) {
      return res.status(404).json({ error: 'Member not found in this team.' });
    }

    if (targetMember.rows[0].role === 'owner') {
      return res.status(403).json({ error: 'Cannot remove the team owner.' });
    }

    await query('DELETE FROM team_members WHERE team_id = $1 AND user_id = $2', [id, userId]);

    res.json({ message: 'Member removed from team.' });
  } catch (err) {
    console.error('Remove member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/teams/:id/invite
 * Stub: Invite a user to the team via email.
 * In a real app, this would send an email with an invite link.
 */
router.post('/:id/invite', validate(inviteMemberSchema), requireTeamRole('owner', 'admin'), async (req, res) => {
  try {
    const { email } = req.body;
    const { id } = req.params;

    // Get team name for the "email"
    const teamResult = await query('SELECT name FROM teams WHERE id = $1', [id]);
    const teamName = teamResult.rows[0]?.name || 'Unknown Team';

    // Stub: Log the invite instead of sending an email
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 EMAIL INVITE STUB');
    console.log(`   To: ${email}`);
    console.log(`   Team: ${teamName} (ID: ${id})`);
    console.log(`   Invited by: ${req.user.username} (${req.user.email})`);
    console.log(`   Link: https://app.example.com/invite?team=${id}&token=stub-token`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    res.json({
      message: `Invitation sent to ${email} for team "${teamName}".`,
      note: 'This is a stubbed feature. No actual email was sent.',
    });
  } catch (err) {
    console.error('Invite member error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
