import { param, body, query } from "express-validator";
import { RoleEnum as ROLES } from "../types";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import Joi from 'joi';

dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Kolkata");

export const idValidater = [
  param("id").isMongoId().withMessage("Id must be a valid mongo id"),
];

export const roleValidater = [
  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(Object.values(ROLES))
    .withMessage("Role must be in " + Object.values(ROLES).join(", ")),
];

export const roleParamsValidater = [
  query("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(Object.values(ROLES))
    .withMessage("Role must be in " + Object.values(ROLES).join(", ")),
];

export const roleWithQParamsValidater = [
  query("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(Object.values(ROLES))
    .withMessage("Role must be in " + Object.values(ROLES).join(", ")),

  query("q").optional().isString().withMessage("Query must be a string"),
];

export const loginValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Email must be a valid email"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6, max: 20 })
    .withMessage("Password must be between 6 and 20 characters"),
  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(Object.values(ROLES))
    .withMessage("Role must be in " + Object.values(ROLES).join(", ")),
];

export const forgotPasswordValidator = [
  body("newPassword")
    .notEmpty()
    .withMessage("New Password is required")
    .isLength({ min: 6, max: 20 })
    .withMessage("New Password must be between 6 and 20 characters"),
  body("role")
    .notEmpty()
    .withMessage("Role is required")
    .isIn(Object.values(ROLES))
    .withMessage("Role must be in " + Object.values(ROLES).join(", ")),
];

export const registerValidator = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .trim()
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),

  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('confirmPassword')
    .notEmpty().withMessage('Confirm password is required')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),

  body('mobileNumber')
    .notEmpty().withMessage('Mobile number is required')
    .matches(/^\d{10}$/).withMessage('Mobile number must be 10 digits'),

  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['user', 'admin']).withMessage('Invalid role'),

  body('address')
    .optional()
    .trim()
    .isLength({ min: 5 }).withMessage('Address must be at least 5 characters')
];

export const forgotPasswordRequestValidator = [
  body("email").isEmail().normalizeEmail(),
  body("role").isIn(["USER", "ADMIN"]),
];

export const verifyOTPValidator = [
  body("email").isEmail().normalizeEmail(),
  body("otp").isLength({ min: 6, max: 6 }).isNumeric(),
  body("role").isIn(["USER", "ADMIN"]),
];



export const influencerRegisterValidator = [
  Joi.object({
    username: Joi.string()
      .required()
      .min(3)
      .max(30)
      .trim()
      .pattern(/^[a-zA-Z0-9_]+$/)
      .messages({
        'string.empty': 'Username is required',
        'string.min': 'Username must be at least 3 characters',
        'string.max': 'Username cannot exceed 30 characters',
        'string.pattern.base': 'Username can only contain letters, numbers, and underscores'
      }),

    name: Joi.string()
      .required()
      .min(2)
      .max(100)
      .trim()
      .messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters'
      }),

    email: Joi.string()
      .required()
      .email()
      .trim()
      .lowercase()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),

    password: Joi.string()
      .required()
      .min(8)
      .max(50)
      .messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 8 characters',
        'string.max': 'Password cannot exceed 50 characters'
      }),

    mobileNumber: Joi.string()
      .pattern(/^[0-9]{10,15}$/)
      .messages({
        'string.pattern.base': 'Please enter a valid mobile number (10-15 digits)'
      })
      .optional(),

    platform: Joi.string()
      .required()
      .valid('Instagram', 'YouTube', 'TikTok', 'Twitter', 'Facebook', 'Multiple')
      .messages({
        'any.only': 'Please select a valid platform',
        'string.empty': 'Platform is required'
      }),

    niche: Joi.alternatives()
      .try(
        Joi.array().items(Joi.string()),
        Joi.string()
      )
      .required()
      .messages({
        'any.required': 'At least one niche is required'
      }),

    bio: Joi.string()
      .max(500)
      .trim()
      .optional(),

    location: Joi.string()
      .trim()
      .optional(),

    address: Joi.string()
      .max(200)
      .optional(),

    languages: Joi.alternatives()
      .try(
        Joi.array().items(Joi.string()),
        Joi.string()
      )
      .optional()
  })
];

export const brandRegisterValidator = [
  Joi.object({
    brandName: Joi.string()
      .required()
      .min(2)
      .max(100)
      .trim()
      .messages({
        'string.empty': 'Brand name is required',
        'string.min': 'Brand name must be at least 2 characters',
        'string.max': 'Brand name cannot exceed 100 characters'
      }),

    contactPerson: Joi.string()
      .required()
      .min(2)
      .trim()
      .messages({
        'string.empty': 'Contact person name is required',
        'string.min': 'Contact person name must be at least 2 characters'
      }),

    email: Joi.string()
      .required()
      .email()
      .trim()
      .lowercase()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),

    password: Joi.string()
      .required()
      .min(8)
      .max(50)
      .messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 8 characters',
        'string.max': 'Password cannot exceed 50 characters'
      }),

    contactPosition: Joi.string()
      .max(100)
      .trim()
      .optional(),

    mobileNumber: Joi.string()
      .pattern(/^[0-9]{10,15}$/)
      .messages({
        'string.pattern.base': 'Please enter a valid mobile number (10-15 digits)'
      })
      .optional(),

    businessType: Joi.string()
      .valid(
        'Sole Proprietorship',
        'Partnership',
        'Corporation',
        'LLC',
        'Startup',
        'Agency',
        'Enterprise',
        'Non-Profit'
      )
      .optional(),

    industry: Joi.alternatives()
      .try(
        Joi.array().items(Joi.string()),
        Joi.string()
      )
      .required()
      .messages({
        'any.required': 'At least one industry is required'
      }),

    companySize: Joi.string()
      .valid(
        '1-10 employees',
        '11-50 employees',
        '51-200 employees',
        '201-500 employees',
        '501-1000 employees',
        '1000+ employees'
      )
      .optional(),

    website: Joi.string()
      .uri()
      .optional(),

    description: Joi.string()
      .max(1000)
      .trim()
      .optional()
  })
];