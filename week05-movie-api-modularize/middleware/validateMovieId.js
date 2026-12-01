export const validateMovieId = (req, res, next) => {
    const id = Number(req.params.id);
    
    if (isNaN(id) || !Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid ID. Must be a positive integer." });
    }
    
    res.locals.movieId = id;
    
    next();
};