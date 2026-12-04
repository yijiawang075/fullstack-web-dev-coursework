import pool from "../config/db.js";

export const findUserByEmail = async (email) => {
    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
};

export const createUser = async (userData) => {
    const { email, password_hash, role } = userData;
    const result = await pool.query(
        `INSERT INTO users (email, password_hash, role) 
         VALUES ($1, $2, $3) 
         RETURNING id, email, role, created_at`,
        [email, password_hash, role || 'user']
    );
    return result.rows[0];
};