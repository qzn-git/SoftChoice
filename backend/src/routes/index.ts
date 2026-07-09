import express from 'express';
import auth from './auth';
import software from './software';
import users from './users';
import feedback from './feedback';
import profile from './profile';
import categories from './categories';

const router = express.Router();

router.use('/auth', auth);
router.use('/software', software);
router.use('/users', users);
router.use('/feedback', feedback);
router.use('/profile', profile);
router.use('/categories', categories);

export default router;