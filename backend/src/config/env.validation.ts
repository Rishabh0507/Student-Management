import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
  CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
  DATABASE_URL: Joi.string()
    .pattern(/^mysql:\/\/.+\/document_editor(?:\?.*)?$/u)
    .required()
    .messages({
      'string.pattern.base':
        'DATABASE_URL must be a MySQL connection string for the document_editor database',
    }),
  DATABASE_CONNECT_ON_STARTUP: Joi.boolean().truthy('true').falsy('false').default(false),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('1h'),
});
