import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool;

try {
    console.log('=== KONEKSYON BAZDONE KONFIGIRASYON ===');
    console.log('DATABASE_URL egziste:', !!process.env.DATABASE_URL);
    
    if (process.env.DATABASE_URL) {
        console.log('DATABASE_URL:', process.env.DATABASE_URL.replace(/:([^:@]+)@/, ':****@'));
        
        // Parse DATABASE_URL
        const url = new URL(process.env.DATABASE_URL);
        
        // Ekstrai pò, host, itilizatè, modpas, ak non bazdone
        const host = url.hostname;
        const port = url.port || 3306;
        const user = url.username;
        const password = url.password;
        const database = url.pathname.substring(1); // retire '/' nan kòmansman an
        
        console.log('Detay koneksyon:');
        console.log('- Host:', host);
        console.log('- Pò:', port);
        console.log('- Itilizatè:', user);
        console.log('- Bazdone:', database);
        console.log('- Modpas:', password ? '****' : 'Pa gen');
        
        // Kreye konfigirasyon koneksyon
        const connectionConfig = {
            host: host,
            port: parseInt(port),
            user: user,
            password: password,
            database: database,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            connectTimeout: 10000, // 10 segond
            ssl: {
                rejectUnauthorized: false
            }
        };
        
        pool = mysql.createPool(connectionConfig);
        console.log('✅ Pool bazdone kreye ak siksè pou Railway');
        
    } else {
        // Si pa gen DATABASE_URL, itilize env variables endividyèl
        console.log('❌ DATABASE_URL pa defini. Itilize env variables endividyèl.');
        pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'admin_system',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
    }
    
    // Test koneksyon an
    console.log('⌛ Ap teste koneksyon bazdone...');
    const connection = await pool.getConnection();
    const [rows] = await connection.execute('SELECT NOW() as server_time, DATABASE() as db_name');
    
    console.log('✅ Koneksyon bazdone etabli avèk siksè!');
    console.log('📅 Lè sèvè:', rows[0].server_time);
    console.log('🗄️  Bazdone:', rows[0].db_name);
    
    connection.release();
    
} catch (error) {
    console.error('❌ ERÈ KONEKSYON BAZDONE:');
    console.error('Mesaj:', error.message);
    console.error('Kòd:', error.code);
    console.error('Nimewo erè:', error.errno);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error('\n💡 Pwoblèm otantifikasyon:');
        console.error('- Verifye non itilizatè ak modpas');
        console.error('- Asire w itilizatè a gen aksè nan bazdone a');
    } else if (error.code === 'ENOTFOUND') {
        console.error('\n💡 Pwoblèm rezo:');
        console.error('- Hostname pa jwenn');
        console.error('- Verifye koneksyon entènèt ou');
        console.error('- Asire w hostname a kòrèk');
    } else if (error.code === 'ECONNREFUSED') {
        console.error('\n💡 Pwoblèm koneksyon:');
        console.error('- Pò a pa ouvè');
        console.error('- Sèvè MySQL pa ap kouri');
        console.error('- Firewall ap bloke koneksyon an');
    }
    
    // Kreye yon pool vid pou anpeche aplikasyon an kraze
    pool = {
        execute: async () => {
            throw new Error('Bazdone pa konekte: ' + error.message);
        },
        getConnection: async () => {
            throw new Error('Bazdone pa konekte: ' + error.message);
        },
        end: async () => {
            console.log('Pool bazdone fèmen');
        }
    };
    
    console.log('\n⚠️  Aplikasyon an ap kouri san bazdone!');
    console.log('⚠️  Fonksyonalite bazdone yo pap mache!');
}

export default pool;