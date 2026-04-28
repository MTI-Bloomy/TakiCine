import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Movie } from '../models/movie';
import { Review } from '../models/review';

@Injectable({
  providedIn: 'root',
})
export class MoviesApi {
  private readonly httpClient = inject(HttpClient);
  private readonly url = 'http://localhost:8080';

  getMovies(): Observable<Movie[]> {
    return this.httpClient.get<Movie[]>(`${this.url}/movies`);
  }

  addMovie(movie: Movie): Observable<Movie> {
    return this.httpClient.post<Movie>(`${this.url}/movies`, movie);
  }

  addReview(review: Review): Observable<Review> {
    return this.httpClient.post<Review>(`${this.url}/reviews`, review);
  }

  updateMovie(movie: Movie): Observable<Movie> {
    return this.httpClient.put<Movie>(`${this.url}/movies/${movie.id}`, movie);
  }

  deleteMovie(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.url}/movies/${id}`);
  }
}
