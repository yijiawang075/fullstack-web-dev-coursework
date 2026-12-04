
export const validateMovie = (schema) => {
  
    return (req, res, next) => {
    
        const { value, error } = schema.validate(req.body, {
            abortEarly: false,
        });

        if (error) {
            const errorMessages = error.details.map((detail) => detail.message);
            return res.status(400).json({ errors: errorMessages });
        }

        req.body = value;

        next();
    };
};