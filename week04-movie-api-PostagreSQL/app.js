require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const pool = require("./db");

const app = express();
app.use(morgan("dev"));
app.use(express.json());

function validateMovie(body, isPatch = false) {
    if (!isPatch && (!body.title || !body.director || body.year === undefined)) {
        return "Missing required fields: title, director, year";
    }
    return null;
}

// 5.1 GET All Movies
app.get("/movies", async (req, res, next) => {
    try {
        const { director, year, sortBy } = req.query;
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

        // sql injection  prevention
        const allowedSort = { id: "id", year: "release_year", title: "title" };
        const orderBy = allowedSort[sortBy] || "id";
        query += ` ORDER BY ${orderBy}`;

        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (error) {
        next(error);
    }
});

// 5.2 GET One Movie
app.get("/movies/:id", async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    try {
        const result = await pool.query(
            "SELECT id, title, director, release_year AS year FROM movies WHERE id = $1",
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

// 5.3 POST a Movie
app.post("/movies", async (req, res, next) => {
    const errorMsg = validateMovie(req.body);
    if (errorMsg) return res.status(400).json({ error: errorMsg });

    const { title, director, year } = req.body;
    try {
        const result = await pool.query(
            `INSERT INTO movies (title, director, release_year) 
             VALUES ($1, $2, $3) 
             RETURNING id, title, director, release_year AS year`,
            [title, director, year]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

// 5.4 PUT – Full Replacement
app.put("/movies/:id", async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    const errorMsg = validateMovie(req.body);
    if (errorMsg) return res.status(400).json({ error: errorMsg });

    const { title, director, year } = req.body;
    try {
        const result = await pool.query(
            `UPDATE movies 
             SET title = $1, director = $2, release_year = $3 
             WHERE id = $4 
             RETURNING id, title, director, release_year AS year`,
            [title, director, year, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

// 5.5 PATCH – Partial Update
app.patch("/movies/:id", async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    const updates = req.body;
    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: "Empty PATCH body" });
    }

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
        return res.status(400).json({ error: "No valid fields to update" });
    }

    values.push(id);
    const idParamIndex = paramIndex;

    const query = `
        UPDATE movies 
        SET ${setClauses.join(", ")} 
        WHERE id = $${idParamIndex} 
        RETURNING id, title, director, release_year AS year
    `;

    try {
        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json(result.rows[0]);
    } catch (error) {
        next(error);
    }
});

// 5.6 DELETE a Movie
app.delete("/movies/:id", async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    try {
        const result = await pool.query(
            "DELETE FROM movies WHERE id = $1 RETURNING id",
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.status(204).send(); 
    } catch (error) {
        next(error);
    }
});

// 5.7 Centralized error middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal Server Error" });
});

app.get("/health/database", async (req, res, next) => {
    try {
        const result = await pool.query("SELECT NOW() AS database_time");
        res.json({
            status: "ok",
            databaseTime: result.rows[0].database_time
        });
    } catch (error) {
        next(error);
    }
});
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});