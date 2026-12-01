import pool from "../config/db.js";

// 1. GET ALL
export const findAll = async (filters) => {
    const { director, year, sortBy } = filters;
    let query = "SELECT id, title, director, release_year AS year FROM movies";
    let conditions = [];
    let values = [];
    let paramIndex = 1;

    if (director) {
        conditions.push(`director = $${paramIndex++}`);
        values.push(director);
    }
    if (year) {
        conditions.push(`release_year = $${paramIndex++}`);
        values.push(Number(year));
    }
    if (conditions.length > 0) {
        query += " WHERE " + conditions.join(" AND ");
    }

    const allowedSort = { id: "id", year: "release_year", title: "title" };
    const orderBy = allowedSort[sortBy] || "id";
    query += ` ORDER BY ${orderBy}`;

    const result = await pool.query(query, values);
    return result.rows;
};

// 2. GET ONE
export const findById = async (id) => {
    const result = await pool.query(
        "SELECT id, title, director, release_year AS year FROM movies WHERE id = $1",
        [id]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
};

// 3. C
export const create = async (movie) => {
    const { title, director, year } = movie;
    const result = await pool.query(
        `INSERT INTO movies (title, director, release_year) 
         VALUES ($1, $2, $3) 
         RETURNING id, title, director, release_year AS year`,
        [title, director, year]
    );
    return result.rows[0];
};

// 4. U
export const replace = async (id, movie) => {
    const { title, director, year } = movie;
    const result = await pool.query(
        `UPDATE movies 
         SET title = $1, director = $2, release_year = $3 
         WHERE id = $4 
         RETURNING id, title, director, release_year AS year`,
        [title, director, year, id]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
};

// 5. R
export const update = async (id, updates) => {
    const allowedFields = { title: "title", director: "director", year: "release_year" };
    let setClauses = [];
    let values = [];
    let paramIndex = 1;

    for (const key in updates) {
        if (allowedFields[key]) {
            setClauses.push(`${allowedFields[key]} = $${paramIndex++}`);
            values.push(updates[key]);
        }
    }

    
    if (setClauses.length === 0) {
        return null;
    }

    values.push(id);
    const idParamIndex = paramIndex;

    const query = `
        UPDATE movies 
        SET ${setClauses.join(", ")} 
        WHERE id = $${idParamIndex} 
        RETURNING id, title, director, release_year AS year
    `;

    const result = await pool.query(query, values);
    return result.rows.length > 0 ? result.rows[0] : null;
};

// 6. D
export const remove = async (id) => {
    const result = await pool.query(
        "DELETE FROM movies WHERE id = $1 RETURNING id",
        [id]
    );
    return result.rows.length > 0;
};