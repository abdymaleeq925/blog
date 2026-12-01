import { Router } from 'express';

import { createMessage } from '../controllers/messageController.js';
import { messageValidation } from '../validations/validation.js';
import handleValidation from '../validations/handleValidation.js';
import { messageLimiter } from '../utils/rateLimiters.js';

const router = Router();

router.post('/', messageLimiter, messageValidation, handleValidation, createMessage);

export default router;
