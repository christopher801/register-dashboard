import express from 'express';
import { 
    register, 
    login, 
    getAllUsers, 
    deleteUser, 
    updateUserRole 
} from '../controllers/authController.js';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Rout piblik
router.post('/register', register);
router.post('/login', login);

// Rout pwoteje (admin sèlman)
router.get('/users', verifyToken, isAdmin, getAllUsers);
router.delete('/users/:id', verifyToken, isAdmin, deleteUser);
router.put('/users/:id/role', verifyToken, isAdmin, updateUserRole);

export default router;