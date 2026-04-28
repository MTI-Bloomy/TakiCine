import { Component, EventEmitter, inject, input, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
import { TextareaModule } from 'primeng/textarea';
import { finalize } from 'rxjs';
import { MoviesApi } from '../services/movies-api';
import { Movie } from '../models/movie';
import { Review } from '../models/review';

@Component({
  selector: 'app-add-review',
  standalone: true,
  imports: [FormsModule, ButtonModule, DialogModule, RatingModule, TextareaModule],
  templateUrl: './add-review.html',
  styleUrl: './add-review.scss',
})
export class AddReview {
  private readonly moviesApi = inject(MoviesApi);

  movie = input<Movie | null>(null);
  visible = input(false);
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() reviewSaved = new EventEmitter<void>();

  reviewText = '';
  rating = 0;
  submitted = signal(false);
  isSaving = signal(false);
  errorMessage = signal('');

  isInvalidField(value: string): boolean {
    return this.submitted() && !value.trim();
  }

  isRatingInvalid(): boolean {
    return this.submitted() && !this.rating;
  }

  isFormInvalid(): boolean {
    return !this.reviewText.trim() || !this.rating;
  }

  closeDialog(): void {
    this.visibleChange.emit(false);
    this.resetForm();
  }

  private resetForm(): void {
    this.reviewText = '';
    this.rating = 0;
    this.submitted.set(false);
    this.errorMessage.set('');
  }

  saveReview(): void {
    this.submitted.set(true);
    this.errorMessage.set('');

    const currentMovie = this.movie();
    if (!currentMovie?.id || this.isFormInvalid() || this.isSaving()) {
      return;
    }

    const review: Review = {
      user: {
        id: 24,
      },
      movie: {
        id: currentMovie.id,
      },
      rate: this.rating,
      text: this.reviewText.trim(),
      reviewDate: new Date().toISOString(),
    };

    this.isSaving.set(true);

    this.moviesApi
      .addReview(review)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.reviewSaved.emit();
          this.closeDialog();
        },
        error: () => this.errorMessage.set("Impossible d'envoyer la review pour le moment."),
      });
  }
}
