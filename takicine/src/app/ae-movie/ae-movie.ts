import { Component, EventEmitter, inject, input, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MoviesApi } from '../services/movies-api';
import { Movie } from '../models/movie';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-ae-movie',
  imports: [FormsModule, ButtonModule, DatePickerModule, InputTextModule, TextareaModule],
  templateUrl: './ae-movie.html',
  styleUrl: './ae-movie.scss',
})
export class AEMovie implements OnInit {
  private readonly moviesApi = inject(MoviesApi);

  movieId = input<number>(-1);
  @Output() dialogClosed = new EventEmitter<void>();
  @Output() movieSaved = new EventEmitter<Movie>();
  releaseDate: Date | null = null;
  submitted = signal(false);
  isSaving = signal(false);
  errorMessage = signal('');

  movie = signal<Movie>({
    title: '',
    director: '',
    releaseDate: new Date(),
    synopsis: '',
    id: undefined,
    rate: undefined,
    image: undefined,
  });

  ngOnInit(): void {
    if (this.movieId() === -1) {
      return;
    }

    this.moviesApi.getMovies().subscribe((movies) => {
      const foundMovie = movies.find((m) => m.id === this.movieId());
      if (foundMovie) {
        this.movie.set({ ...foundMovie, releaseDate: new Date(foundMovie.releaseDate) });
        this.releaseDate = new Date(foundMovie.releaseDate);
      } else {
        console.error(`Movie with id ${this.movieId()} not found.`);
        this.errorMessage.set("Le film n'a pas ete trouve.");
      }
    });
  }

  isInvalidField(value: string): boolean {
    return this.submitted() && !value.trim();
  }

  isReleaseDateInvalid(): boolean {
    return this.submitted() && !this.releaseDate;
  }

  isFormInvalid(): boolean {
    return (
      !this.movie().title.trim() ||
      !this.movie().director.trim() ||
      !this.movie().synopsis.trim() ||
      !this.releaseDate
    );
  }

  close(): void {
    this.dialogClosed.emit();
  }

  saveMovie(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    if (this.isFormInvalid() || this.isSaving()) {
      return;
    }

    const payload: Movie = {
      ...this.movie(),
      title: this.movie().title.trim(),
      director: this.movie().director.trim(),
      synopsis: this.movie().synopsis.trim(),
      releaseDate: this.releaseDate as Date,
    };

    this.isSaving.set(true);

    const request$ =
      this.movieId() === -1
        ? this.moviesApi.addMovie(payload)
        : this.moviesApi.updateMovie(payload);

    request$.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: (savedMovie) => {
        this.movieSaved.emit(savedMovie);
        this.dialogClosed.emit();
      },
      error: () => this.errorMessage.set('Une erreur est survenue. Veuillez reessayer.'),
    });
  }

  addMovie(): void {
    this.saveMovie();
  }

  updateMovie(): void {
    this.saveMovie();
  }
}
