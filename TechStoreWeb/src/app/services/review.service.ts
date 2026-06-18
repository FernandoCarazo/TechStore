import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Review } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private readonly apiUrl = 'http://localhost:5259/api/Reviews';

  constructor(private http: HttpClient) {}

  getProductReviews(productId: number) {
    return this.http.get<Review[]>(`${this.apiUrl}/product/${productId}`);
  }

  postReview(review: Partial<Review>) {
    return this.http.post<Review>(this.apiUrl, review);
  }

  updateReview(reviewId: number, review: Partial<Review>) {
    return this.http.put<Review>(`${this.apiUrl}/${reviewId}`, review);
  }

  deleteReview(reviewId: number) {
    return this.http.delete(`${this.apiUrl}/${reviewId}`);
  }
}
