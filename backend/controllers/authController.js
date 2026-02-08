import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

// Enskripsyon itilizatè
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Verifye si email la deja egziste
        const [existingUser] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'Email sa a deja itilize.' });
        }
        
        // Hash modpas la
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        // Kreye itilizatè a
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "user")',
            [name, email, hashedPassword]
        );
        
        res.status(201).json({ 
            message: 'Itilizatè kreye avèk siksè!', 
            userId: result.insertId 
        });
    } catch (error) {
        console.error('Erè nan enskripsyon:', error);
        res.status(500).json({ message: 'Erè sèvè.' });
    }
};

// Koneksyon
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Chèche itilizatè a
        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );
        
        if (users.length === 0) {
            return res.status(400).json({ message: 'Email oswa modpas enkorek.' });
        }
        
        const user = users[0];
        
        // Verifye modpas la
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Email oswa modpas enkorek.' });
        }
        
        // Kreye token JWT
        const token = jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                role: user.role,
                name: user.name
            },
            process.env.JWT_SECRET || 'secret_key',
            { expiresIn: '24h' }
        );
        
        res.json({ 
            message: 'Koneksyon reyisi!',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Erè nan koneksyon:', error);
        res.status(500).json({ message: 'Erè sèvè.' });
    }
};

// Jwenn tout itilizatè yo (admin sèlman)
export const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.execute(
            'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        
        res.json(users);
    } catch (error) {
        console.error('Erè nan jwenn itilizatè:', error);
        res.status(500).json({ message: 'Erè sèvè.' });
    }
};

// Efase itilizatè (admin sèlman)
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Anpeche yon admin efase tèt li
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({ message: 'Ou pa ka efase kont ou menm.' });
        }
        
        const [result] = await pool.execute(
            'DELETE FROM users WHERE id = ?',
            [id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Itilizatè pa jwenn.' });
        }
        
        res.json({ message: 'Itilizatè efase avèk siksè.' });
    } catch (error) {
        console.error('Erè nan efase itilizatè:', error);
        res.status(500).json({ message: 'Erè sèvè.' });
    }
};

// Modifye role itilizatè (admin sèlman)
export const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        
        // Verifye si role a valab
        if (!['admin', 'user'].includes(role)) {
            return res.status(400).json({ message: 'Role envalid.' });
        }
        
        const [result] = await pool.execute(
            'UPDATE users SET role = ? WHERE id = ?',
            [role, id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Itilizatè pa jwenn.' });
        }
        
        res.json({ message: 'Role itilizatè modifye avèk siksè.' });
    } catch (error) {
        console.error('Erè nan modifye role:', error);
        res.status(500).json({ message: 'Erè sèvè.' });
    }
};