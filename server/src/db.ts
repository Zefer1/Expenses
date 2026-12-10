import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;
pg.types.setTypeParser(1082, (value: string) => value);

const pool = new Pool({
    port: Number(process.env.DB_PORT),
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

export default pool;