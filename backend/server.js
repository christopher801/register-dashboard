import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import pool from './config/db.js';

// Chaje env variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Afiche env variables yo (san modpas)
console.log('\n=== SÈVÈ ADMIN SYSTEM ===');
console.log('📅 Lè demaraj:', new Date().toISOString());
console.log('🔧 Enviwonman:', process.env.NODE_ENV || 'development');
console.log('🚪 Pò:', PORT);
console.log('🔑 JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not set');
console.log('🌐 DATABASE_URL:', process.env.DATABASE_URL ? 
    process.env.DATABASE_URL.replace(/:([^:@]+)@/, ':****@') : 
    'Not set');
console.log('===========================\n');

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL ? 
        process.env.FRONTEND_URL.split(',') : 
        ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route santé pou tès koneksyon
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT 1 as healthy');
        
        res.json({ 
            status: 'healthy',
            service: 'Admin System API',
            database: 'connected',
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV || 'development'
        });
    } catch (error) {
        res.status(500).json({ 
            status: 'unhealthy',
            service: 'Admin System API',
            database: 'disconnected',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Route tès bazdone
app.get('/api/test-db', async (req, res) => {
    try {
        // Verifye si tab users la egziste
        const [tables] = await pool.execute(
            'SHOW TABLES LIKE ?', 
            ['users']
        );
        
        if (tables.length === 0) {
            return res.json({
                message: 'Bazdone konekte, men tab "users" pa egziste',
                suggestion: 'Kreye tab la ak: CREATE TABLE users...'
            });
        }
        
        // Konte kantite itilizatè
        const [countResult] = await pool.execute('SELECT COUNT(*) as count FROM users');
        const userCount = countResult[0].count;
        
        // Jwenn enfòmasyon bazdone
        const [dbInfo] = await pool.execute('SELECT DATABASE() as db, USER() as user, @@version as version');
        
        res.json({
            status: 'success',
            database: {
                name: dbInfo[0].db,
                user: dbInfo[0].user,
                version: dbInfo[0].version,
                tables: ['users'], // Ou ka modifye sa pou jwenn tout tab yo
                user_count: userCount
            },
            connection: 'active'
        });
        
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message,
            code: error.code
        });
    }
});

// Routs API prensipal
app.use('/api/auth', authRoutes);

// Route akeyi
app.get('/', (req, res) => {
    res.json({ 
        message: 'API Sistèm Admin la ap mache byen!',
        version: '1.0.0',
        endpoints: {
            health: '/api/health',
            test_db: '/api/test-db',
            register: 'POST /api/auth/register',
            login: 'POST /api/auth/login',
            users: 'GET /api/auth/users (admin only)'
        },
        documentation: 'Konsilte README.md pou plis enfòmasyon'
    });
});

// Rann 404
app.use((req, res) => {
    res.status(404).json({ 
        message: 'Rout pa jwenn.',
        path: req.path,
        method: req.method,
        available_endpoints: ['/', '/api/health', '/api/auth/*']
    });
});

// Manyen erè global
app.use((err, req, res, next) => {
    console.error('📛 ERÈ GLOBAL:', err.stack || err.message);
    
    const statusCode = err.statusCode || 500;
    const message = process.env.NODE_ENV === 'production' 
        ? 'Yon erè entèn te rive' 
        : err.message;
    
    const errorResponse = {
        status: 'error',
        message: message,
        ...(process.env.NODE_ENV !== 'production' && { 
            stack: err.stack,
            details: err.details 
        })
    };
    
    res.status(statusCode).json(errorResponse);
});

// Fonksyon pou kreye tab si li pa egziste
const createTablesIfNotExist = async () => {
    try {
        const connection = await pool.getConnection();
        
        // Verifye si tab users la egziste
        const [tables] = await connection.execute(
            "SHOW TABLES LIKE 'users'"
        );
        
        if (tables.length === 0) {
            console.log('📋 Tab "users" pa egziste. Ap kreye li...');
            
            await connection.execute(`
                CREATE TABLE users (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    name VARCHAR(100) NOT NULL,
                    email VARCHAR(100) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    role ENUM('user', 'admin') DEFAULT 'user',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `);
            
            console.log('✅ Tab "users" kreye avèk siksè!');
            
            // Kreye yon admin premye si tab la vid
            const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
            
            if (userCount[0].count === 0) {
                console.log('👤 Pa gen okenn itilizatè. Kreye youn...');
                // Ou ka kreye yon admin isit si w vle
                console.log('💡 Enskri premye itilizatè a nan /register');
            }
        } else {
            console.log('✅ Tab "users" deja egziste');
        }
        
        connection.release();
    } catch (error) {
        console.error('❌ Erè nan kreye tab:', error.message);
    }
};

// Kouri sèvè a
const startServer = async () => {
    try {
        // Test koneksyon bazdone
        const [result] = await pool.execute('SELECT 1');
        
        if (result) {
            console.log('✅ Koneksyon bazdone verifye');
            
            // Kreye tab si nesesè
            await createTablesIfNotExist();
            
            // Kouri sèvè a
            app.listen(PORT, () => {
                console.log(`\n🚀 SÈVÈ LANSÉ!`);
                console.log(`📍 URL lokal: http://localhost:${PORT}`);
                console.log(`📍 URL API: http://localhost:${PORT}/api`);
                console.log(`📍 Tès santé: http://localhost:${PORT}/api/health`);
                console.log(`📍 Tès bazdone: http://localhost:${PORT}/api/test-db`);
                console.log(`\n📚 Endpoints API:`);
                console.log(`   POST /api/auth/register - Enskri nouvo itilizatè`);
                console.log(`   POST /api/auth/login - Konekte`);
                console.log(`   GET  /api/auth/users - Jwenn lis itilizatè (admin)`);
                console.log(`\n⚡ Sistèm admin prè pou itilize!\n`);
            });
        }
    } catch (error) {
        console.error('\n❌ PROBLEM KONEKSYON BAZDONE:');
        console.error('Mesaj:', error.message);
        
        console.log('\n⚠️  Sèvè a ap kouri SANS bazdone.');
        console.log('⚠️  Fonksyonalite bazdone yo pap mache!');
        
        // Toujou kouri sèvè a pou API yo, men reponn ak erè pou tout demann bazdone
        app.listen(PORT, () => {
            console.log(`\n⚠️  Sèvè kouri sou pò ${PORT} (SAN BAZDONE)`);
            console.log(`⚠️  API yo ap mache, men tout demann bazdone ap echwe\n`);
        });
    }
};

startServer();

// Manyen pwoprèman fèmen
process.on('SIGTERM', async () => {
    console.log('\n🔴 Sèvè ap fèmen...');
    try {
        await pool.end();
        console.log('✅ Koneksyon bazdone fèmen');
    } catch (error) {
        console.error('❌ Erè nan fèmen bazdone:', error.message);
    }
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('\n🔴 Sèvè ap fèmen (Ctrl+C)...');
    try {
        await pool.end();
        console.log('✅ Koneksyon bazdone fèmen');
    } catch (error) {
        console.error('❌ Erè nan fèmen bazdone:', error.message);
    }
    process.exit(0);
});