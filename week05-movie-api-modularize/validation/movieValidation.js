import Joi from "joi";

const currentYearPlusFive = new Date().getFullYear() + 5;

// 1. POST & PUT Schema
export const movieCreateSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required(),
    director: Joi.string()
        .trim()
        .min(1)
        .max(255)
        .required(),
    year: Joi.number()
        .integer()
        .min(1888)
        .max(currentYearPlusFive)
        .required()
}).unknown(false); 

// 2. PATCH Schema
export const movieUpdateSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(1)
        .max(255),
    director: Joi.string()
        .trim()
        .min(1)
        .max(255),
    year: Joi.number()
        .integer()
        .min(1888)
        .max(currentYearPlusFive)
})
.unknown(false) 
.min(1); 