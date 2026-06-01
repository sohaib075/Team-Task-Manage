const { query } = require('../config/db');

/**
 * Role-based access control middleware.
 * Checks if the current user has one of the required roles in the specified team.
 *
 * @param  {...string} allowedRoles - Roles that are permitted (e.g., 'owner', 'admin')
 * @returns {Function} Express middleware
 */
const requireTeamRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const teamId = req.params.id || req.params.teamId || req.body.team_id;
      const userId = req.user.id;

      if (!teamId) {
        return res.status(400).json({ error: 'Team ID is required.' });
      }

      const result = await query(
        'SELECT role FROM team_members WHERE team_id = $1 AND user_id = $2',
        [teamId, userId]
      );

      if (result.rows.length === 0) {
        return res.status(403).json({ error: 'You are not a member of this team.' });
      }

      const userRole = result.rows[0].role;

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          error: `This action requires one of the following roles: ${allowedRoles.join(', ')}.`,
        });
      }

      // Attach role to request for downstream use
      req.teamRole = userRole;
      next();
    } catch (err) {
      console.error('RBAC middleware error:', err);
      res.status(500).json({ error: 'Internal server error.' });
    }
  };
};

/**
 * Middleware to check if user is a member of a team (any role).
 */
const requireTeamMember = async (req, res, next) => {
  try {
    const teamId = req.params.id || req.params.teamId || req.body.team_id || req.query.team_id;
    const userId = req.user.id;

    if (!teamId) {
      return next(); // No team context, skip check
    }

    const result = await query(
      'SELECT role FROM team_members WHERE team_id = $1 AND user_id = $2',
      [teamId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'You are not a member of this team.' });
    }

    req.teamRole = result.rows[0].role;
    next();
  } catch (err) {
    console.error('Team member check error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

module.exports = { requireTeamRole, requireTeamMember };
