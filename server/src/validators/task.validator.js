const Joi = require('joi');

/**
 * Validation schema for creating a task.
 */
const createTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .required()
    .messages({
      'string.min': 'Task title must be at least 2 characters',
      'string.max': 'Task title must be at most 200 characters',
    }),

  description: Joi.string()
    .trim()
    .max(2000)
    .allow('', null)
    .optional(),

  status: Joi.string()
    .valid('todo', 'in_progress', 'done')
    .default('todo')
    .optional(),

  priority: Joi.string()
    .valid('low', 'medium', 'high')
    .default('medium')
    .optional(),

  due_date: Joi.date()
    .iso()
    .allow(null)
    .optional(),

  team_id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Team ID must be a number',
      'any.required': 'Team ID is required',
    }),

  assigned_to: Joi.number()
    .integer()
    .positive()
    .allow(null)
    .optional(),
});

/**
 * Validation schema for updating a task.
 */
const updateTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .optional(),

  description: Joi.string()
    .trim()
    .max(2000)
    .allow('', null)
    .optional(),

  status: Joi.string()
    .valid('todo', 'in_progress', 'done')
    .optional(),

  priority: Joi.string()
    .valid('low', 'medium', 'high')
    .optional(),

  due_date: Joi.date()
    .iso()
    .allow(null)
    .optional(),

  assigned_to: Joi.number()
    .integer()
    .positive()
    .allow(null)
    .optional(),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

module.exports = { createTaskSchema, updateTaskSchema };
