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
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-movies-list',
  imports: [DatePipe, ButtonModule, TableModule, TruncatePipe, DialogModule, AEMovie],
  templateUrl: './movies-list.html',
  styleUrl: './movies-list.scss',
})
export class MoviesList implements OnInit {
  private readonly moviesApi = inject(MoviesApi);
  private destroyRef = inject(DestroyRef);
  private messageService = inject(MessageService);

  movies = signal<Movie[]>([]);

  dialogVisibility: boolean = false;
  dialogType: 'Add' | 'Edit' = 'Add';
  selectedMovieId: number | null = null;
  synopsisDialogVisible: boolean = false;
  selectedSynopsis: string = '';

  ngOnInit(): void {
    this.refreshMovies();
  }

  refreshMovies(): void {
    this.moviesApi.getMovies().subscribe((res) => this.movies.set(res));
  }

  deleteMovie(id: number): void {
    this.moviesApi
      .deleteMovie(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.movies.set(this.movies().filter((film) => film.id !== id)));

    this.messageService.clear('toast');
    this.messageService.add({
      severity: 'success',
      summary: 'Film supprimé !',
      detail: `Le film a bien été supprimé.`,
      key: 'toast',
    });
  }

  showDialog(type: 'Add' | 'Edit', movieId?: number): void {
    this.dialogType = type;
    this.selectedMovieId = type === 'Edit' ? (movieId ?? null) : null;
    this.dialogVisibility = true;
  }

  closeDialog(): void {
    this.dialogVisibility = false;
    this.selectedMovieId = null;
  }

  onMovieSaved(savedMovie: Movie): void {
    if (savedMovie.id === undefined || savedMovie.id === null) {
      this.refreshMovies();
      return;
    }

    const currentMovies = this.movies();
    const existingIndex = currentMovies.findIndex((movie) => movie.id === savedMovie.id);

    if (existingIndex === -1) {
      this.movies.set([...currentMovies, savedMovie]);

      this.messageService.clear('toast');
      this.messageService.add({
        severity: 'success',
        summary: 'Nouveau film ajouté !',
        detail: `Le film "${savedMovie.title}" a bien été ajouté.`,
        key: 'toast',
      });

      return;
    }

    const updatedMovies = [...currentMovies];
    updatedMovies[existingIndex] = savedMovie;
    this.movies.set(updatedMovies);

    this.messageService.clear('toast');
    this.messageService.add({
      severity: 'success',
      summary: 'Film mis à jour !',
      detail: `Le film "${savedMovie.title}" a bien été mis à jour.`,
      key: 'toast',
    });
  }

  showSynopsis(synopsis: string): void {
    this.selectedSynopsis = synopsis;
    this.synopsisDialogVisible = true;
  }

  closeSynopsisDialog(): void {
    this.synopsisDialogVisible = false;
    this.selectedSynopsis = '';
  }
}
