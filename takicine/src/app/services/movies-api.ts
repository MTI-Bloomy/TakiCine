import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, switchMap, tap } from 'rxjs';
import { Movie } from '../models/movie';

@Injectable({
  providedIn: 'root',
})
export class MoviesApi {
  private readonly httpClient = inject(HttpClient);
  private readonly url = 'http://localhost:8080/movies';

  saveMovieWithImage(
    movie: Movie,
    imageFile: File | null,
    movieIdState: { id: number | null },
  ): Observable<Movie> {
    const movieRequest$ =
      movieIdState.id === null
        ? this.addMovie(movie)
        : this.updateMovie({ ...movie, id: movieIdState.id });

    return movieRequest$.pipe(
      tap((savedMovie) => {
        movieIdState.id = savedMovie.id ?? movieIdState.id;
      }),
      switchMap((savedMovie) => {
        if (!savedMovie.id || !imageFile) {
          return of(savedMovie);
        }

        return this.uploadMovieImage(savedMovie.id, imageFile).pipe(
          map(() => ({
            ...savedMovie,
            image: imageFile.name,
          })),
        );
      }),
    );
  }

  getMovies(): Observable<Movie[]> {
    return this.httpClient.get<Movie[]>(this.url);
  }

  addMovie(movie: Movie): Observable<Movie> {
    return this.httpClient.post<Movie>(this.url, movie);
  }

  updateMovie(movie: Movie): Observable<Movie> {
    return this.httpClient.put<Movie>(`${this.url}/${movie.id}`, movie);
  }

  uploadMovieImage(movieId: number, file: File): Observable<void> {
    const formData = new FormData();
    formData.append('filmImage', file);

    return this.httpClient.put<void>(`${this.url}/${movieId}/image`, formData);
  }

  deleteMovieImage(movieId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.url}/${movieId}/image`);
  }

  deleteMovie(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.url}/${id}`);
  }
}
