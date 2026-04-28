import { Component, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { MoviesApi } from '../services/movies-api';
import { MovieCard } from './movie-card/movie-card';
import { Movie } from '../models/movie';

@Component({
  selector: 'app-home',
  imports: [AsyncPipe, MovieCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly moviesApi = inject(MoviesApi);

  movies$: Observable<Movie[]> = this.moviesApi.getMovies();
}
