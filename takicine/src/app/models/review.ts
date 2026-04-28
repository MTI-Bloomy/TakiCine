export interface Review {
  user: {
    id: number;
  };
  movie: {
    id: number;
  };
  rate: number;
  text: string;
  reviewDate?: string;
}
