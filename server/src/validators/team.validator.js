const Joi = require('joi');

/**
 * Validation schema for creating a team.
 */
const createTeamSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Team name must be at least 2 characters',
      'string.max': 'Team name must be at most 100 characters',
    }),

  description: Joi.string()
    .trim()
    .max(500)
    .allow('', null)
    .optional(),
});

/**
 * Validation schema for updating a team.
 */
const updateTeamSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  description: Joi.string()
    .trim()
    .max(500)
    .allow('', null)
    .optional(),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

/**
 * Validation schema for adding a member to a team.
 */
const addMemberSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
    }),

  role: Joi.string()
    .valid('admin', 'member')
    .default('member')
    .optional(),
});

/**
 * Validation schema for inviting a member via email (stubbed).
 */
const inviteMemberSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
    }),
});

module.exports = {
  createTeamSchema,
  updateTeamSchema,
  addMemberSchema,
  inviteMemberSchema,
};
