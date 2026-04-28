import { Component, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { MoviesApi } from '../services/movies-api';
import { MovieCard } from './movie-card/movie-card';
import { Movie } from '../models/movie';
import { AddReview } from '../add-review/add-review';

@Component({
  selector: 'app-home',
  imports: [AsyncPipe, MovieCard, AddReview],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly moviesApi = inject(MoviesApi);

  movies$: Observable<Movie[]> = this.moviesApi.getMovies();
  selectedMovie = signal<Movie | null>(null);
  reviewDialogVisible = signal(false);

  openReviewDialog(movie: Movie): void {
    this.selectedMovie.set(movie);
    this.reviewDialogVisible.set(true);
  }

  closeReviewDialog(): void {
    this.reviewDialogVisible.set(false);
  }
}
