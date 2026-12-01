import { Router } from 'express';

import { postValidation, commentValidation } from '../validations/validation.js';
import handleValidation from '../validations/handleValidation.js';
import checkUser, { optionalUser } from '../utils/checkUser.js';
import {
  create,
  getAll,
  getOne,
  addView,
  update,
  remove,
  likeTogglePost,
  shareTogglePost,
  toggleComment,
  likeToggleComment,
  replyToggleComment,
} from '../controllers/postController.js';

const router = Router();

// Public
router.get('/posts', getAll);
router.get('/post/:id', getOne);
router.post('/post/:id/view', addView);
router.patch('/post/:postId/shareToggle', optionalUser, shareTogglePost);

// Protected — owner checks happen inside the controllers
router.post('/post/create', checkUser, postValidation, handleValidation, create);
router.patch('/post/:id', checkUser, postValidation, handleValidation, update);
router.delete('/post/:id', checkUser, remove);

router.patch('/post/:postId/likeToggle', checkUser, likeTogglePost);
router.patch('/post/:postId/toggleComment', checkUser, commentValidation, handleValidation, toggleComment);
router.patch('/post/:postId/comment/:commentId/likeToggleComment', checkUser, likeToggleComment);
router.patch(
  '/post/:postId/comment/:commentId/replyToggle',
  checkUser,
  commentValidation,
  handleValidation,
  replyToggleComment
);

export default router;
