import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { registerUser, loginUser, getCurrentUser, logoutUser } from '../controllers/authController.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


router.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, '../public', 'register.html'));
});


router.post('/register', registerUser);

router.post('/login', loginUser);


router.get('/me', getCurrentUser);


router.get('/logout', logoutUser);

export default router;
