import {
  Component,
  EventEmitter,
  inject,
  input,
  OnDestroy,
  OnInit,
  Output,
  signal,
} from '@angular/core';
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
export class AEMovie implements OnInit, OnDestroy {
  private readonly moviesApi = inject(MoviesApi);
  private localPreviewUrl: string | null = null;

  movieId = input<number>(-1);
  @Output() dialogClosed = new EventEmitter<void>();
  @Output() movieSaved = new EventEmitter<Movie>();
  releaseDate: Date | null = null;
  selectedImageFile: File | null = null;
  movieSaveState = { id: null as number | null };
  submitted = signal(false);
  isSaving = signal(false);
  errorMessage = signal('');
  imageError = signal('');
  isDragActive = signal(false);
  imagePreviewUrl = signal<string | null>(null);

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
        this.movieSaveState.id = foundMovie.id ?? null;

        if (foundMovie.id && foundMovie.image) {
          this.imagePreviewUrl.set(`http://localhost:8080/movies/${foundMovie.id}/image`);
        }
      } else {
        console.error(`Movie with id ${this.movieId()} not found.`);
        this.errorMessage.set("Le film n'a pas ete trouve.");
      }
    });
  }

  ngOnDestroy(): void {
    this.clearLocalPreview();
  }

  isInvalidField(value: string): boolean {
    return this.submitted() && !value.trim();
  }

  isReleaseDateInvalid(): boolean {
    return this.submitted() && !this.releaseDate;
  }

  openFilePicker(input: HTMLInputElement): void {
    input.click();
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.setSelectedImage(input.files && input.files.length > 0 ? input.files[0] : null);
  }

  clearSelectedImage(input?: HTMLInputElement): void {
    this.selectedImageFile = null;
    this.imageError.set('');
    this.isDragActive.set(false);
    this.clearLocalPreview();

    if (input) {
      input.value = '';
    }

    if (this.movie().id && this.movie().image) {
      this.imagePreviewUrl.set(`http://localhost:8080/movies/${this.movie().id}/image`);
      return;
    }

    this.imagePreviewUrl.set(null);
  }

  deleteExistingImage(input: HTMLInputElement): void {
    const currentMovieId = this.movie().id;

    if (!currentMovieId || !this.movie().image || this.isSaving()) {
      return;
    }

    this.errorMessage.set('');
    this.isSaving.set(true);

    this.moviesApi
      .deleteMovieImage(currentMovieId)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.movie.set({
            ...this.movie(),
            image: undefined,
          });
          this.imagePreviewUrl.set(null);
          this.clearSelectedImage(input);
        },
        error: () => this.errorMessage.set("Impossible de supprimer l'image pour le moment."),
      });
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragActive.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragActive.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragActive.set(false);
    const file = event.dataTransfer?.files?.[0] ?? null;
    this.setSelectedImage(file);
  }

  private setSelectedImage(file: File | null): void {
    if (!file) {
      this.clearSelectedImage();
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.imageError.set('Le fichier doit etre une image valide.');
      return;
    }

    this.imageError.set('');
    this.selectedImageFile = file;

    this.clearLocalPreview();
    this.localPreviewUrl = URL.createObjectURL(file);
    this.imagePreviewUrl.set(this.localPreviewUrl);
  }

  private clearLocalPreview(): void {
    if (!this.localPreviewUrl) {
      return;
    }

    URL.revokeObjectURL(this.localPreviewUrl);
    this.localPreviewUrl = null;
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

    this.moviesApi
      .saveMovieWithImage(payload, this.selectedImageFile, this.movieSaveState)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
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
