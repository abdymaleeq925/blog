import { body } from 'express-validator';

export const registerValidation = [
  body('email', 'Incorrect e-mail format').trim().isEmail(),
  body('password', 'Password must contain 8 to 128 characters').isString().isLength({ min: 8, max: 128 }),
  body('fullName', 'Full name must contain 3 to 60 characters').isString().trim().isLength({ min: 3, max: 60 }),
];

export const loginValidation = [
  body('email', 'Incorrect e-mail format').trim().isEmail(),
  body('password', 'Password is required').isString().isLength({ min: 1, max: 128 }),
];

export const postValidation = [
  body('title', 'Title must contain 1 to 150 characters').isString().trim().isLength({ min: 1, max: 150 }),
  body('description', 'Description must contain 1 to 300 characters').isString().trim().isLength({ min: 1, max: 300 }),
  body('text', 'Text must contain 3 to 100000 characters').isString().isLength({ min: 3, max: 100000 }),
  body('category', 'Choose a category').isString().trim().isLength({ min: 1, max: 50 }),
  body('imageUrl', 'Upload a cover image').isString().matches(/^\/uploads\/[\w.-]+$/),
];

/** Text is required only when a comment is being added (booleanState === true). */
export const commentValidation = [
  body('commentText', 'Comment must contain 1 to 2000 characters')
    .if((value, { req }) => req.body.booleanState === true)
    .isString()
    .trim()
    .isLength({ min: 1, max: 2000 }),
];

export const messageValidation = [
  body('firstName', 'First name must contain 1 to 100 characters').isString().trim().isLength({ min: 1, max: 100 }),
  body('lastName', 'Last name must contain 1 to 100 characters').isString().trim().isLength({ min: 1, max: 100 }),
  body('email', 'Incorrect e-mail format').trim().isEmail(),
  body('phoneNumber', 'Phone number is too long').optional({ values: 'falsy' }).isString().trim().isLength({ max: 30 }),
  body('message', 'Message must contain 1 to 5000 characters').isString().trim().isLength({ min: 1, max: 5000 }),
];
