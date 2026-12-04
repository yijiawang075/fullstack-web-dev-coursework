import * as movieModel from "../models/movieModel.js";


// 1. GET All
export const getMovies = async (req, res, next) => {
    try {
        const movies = await movieModel.findAll(req.query);
        res.json(movies);
    } catch (error) {
        next(error);
    }
};

// 2. GET One
export const getMovieById = async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    try {
        const movie = await movieModel.findById(id);
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json(movie);
    } catch (error) {
        next(error);
    }
};

// 3. POST
export const addMovie = async (req, res, next) => {
    

    try {
        const newMovie = await movieModel.create(req.body);
        res.location(`/movies/${newMovie.id}`);
        res.status(201).json(newMovie);
    } catch (error) {
        next(error);
    }
};

// 4. PUT
export const replaceMovie = async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    try {
        const updatedMovie = await movieModel.replace(id, req.body);
        if (!updatedMovie) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json(updatedMovie);
    } catch (error) {
        next(error);
    }
};

// 5. PATCH
export const updateMovie = async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    const updates = req.body;
    
    try {
        const updatedMovie = await movieModel.update(id, updates);
        if (!updatedMovie) {
            return res.status(404).json({ error: "Movie not found or no valid fields to update" });
        }
        res.json(updatedMovie);
    } catch (error) {
        next(error);
    }
};

// 6. DELETE
export const deleteMovie = async (req, res, next) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    try {
        const deleted = await movieModel.remove(id);
        if (!deleted) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.status(204).send(); 
    } catch (error) {
        next(error);
    }
};