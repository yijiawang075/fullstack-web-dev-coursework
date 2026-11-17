from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel
from typing import Optional

app = FastAPI()

movies = [
    {
        "id": 1,
        "title": "Inception",
        "director": "Christopher Nolan",
        "year": 2010
    }
]


# Pydantic
class MovieCreate(BaseModel):
    title: str
    director: str
    year: int


class MovieUpdate(BaseModel):
    title: Optional[str] = None
    director: Optional[str] = None
    year: Optional[int] = None

# API 
@app.get("/movies")
def get_movies(
    min_year: int | None = None, 
    director: str | None = None
):
    result = movies.copy()
   
    if min_year is not None:
        result = [
            movie for movie in result 
            if movie["year"] >= min_year
        ]     

    if director is not None:
        result = [
            movie for movie in result 
            if director.lower() in movie["director"].lower()
        ]
        
    return result


@app.get("/movies/{id}")
def get_movie(id: int):
    for movie in movies:
        if movie["id"] == id:
            return movie
    raise HTTPException(status_code=404, detail="Movie not found")


@app.post("/movies", status_code=status.HTTP_201_CREATED)
def create_movie(movie: MovieCreate):
    new_id = max([m["id"] for m in movies], default=0) + 1
    

    new_movie = {
        "id": new_id,
        "title": movie.title,
        "director": movie.director,
        "year": movie.year
    }
    
    movies.append(new_movie)
    return new_movie

@app.put("/movies/{id}")
def replace_movie(id: int, movie: MovieCreate):
    for index, existing_movie in enumerate(movies):
        if existing_movie["id"] == id:
            movies[index] = {
                "id": id,
                "title": movie.title,
                "director": movie.director,
                "year": movie.year
            }
            return movies[index]
            
    raise HTTPException(status_code=404, detail="Movie not found")

@app.patch("/movies/{id}")
def update_movie(id: int, movie: MovieUpdate):
    for index, existing_movie in enumerate(movies):
        if existing_movie["id"] == id:
            update_data = movie.model_dump(exclude_unset=True)
            
            existing_movie.update(update_data)
            return existing_movie
            
    raise HTTPException(status_code=404, detail="Movie not found")

@app.delete("/movies/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_movie(id: int):
    for index, movie in enumerate(movies):
        if movie["id"] == id:
            movies.pop(index)
            return
            
    raise HTTPException(status_code=404, detail="Movie not found")