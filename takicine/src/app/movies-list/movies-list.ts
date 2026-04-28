import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { MoviesApi } from '../services/movies-api';
import { Movie } from '../models/movie';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TruncatePipe } from '../truncate-pipe';
import { DialogModule } from 'primeng/dialog';
import { AEMovie } from '../ae-movie/ae-movie';

@Component({
  selector: 'app-movies-list',
  imports: [DatePipe, ButtonModule, TableModule, TruncatePipe, DialogModule, AEMovie],
  templateUrl: './movies-list.html',
  styleUrl: './movies-list.scss',
})
export class MoviesList implements OnInit {
  private readonly moviesApi = inject(MoviesApi);
  private destroyRef = inject(DestroyRef);

  movies = signal<Movie[]>([]);

  dialogVisibility: boolean = false;
  dialogType: 'Add' | 'Edit' = 'Add';

  ngOnInit(): void {
    this.moviesApi.getMovies().subscribe((res) => this.movies.set(res));
  }

  deleteMovie(id: number): void {
    this.moviesApi
      .deleteMovie(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.movies.set(this.movies().filter((film) => film.id !== id)));
  }

  showDialog(type: 'Add' | 'Edit'): void {
    this.dialogType = type;
    this.dialogVisibility = true;
  }

  closeDialog(): void {
    this.dialogVisibility = false;
  }
}
