'use client';

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { StarRating } from './StarRating';
import { MessageSquare, Star, User, Trash2, Edit2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const REVIEW_RATINGS_BASE =
  process.env.NEXT_PUBLIC_REVIEW_RATINGS_SERVICE_URL || 'http://localhost:4007';

interface Review {
  _id: string;
  userId: string;
  movieId: string;
  review: string;
  createdAt: string;
  updatedAt: string;
}

interface Rating {
  _id: string;
  userId: string;
  movieId: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

interface ReviewRatingSectionProps {
  movieId: string;
  currentUserId?: string;
}

export function ReviewRatingSection({ movieId, currentUserId }: ReviewRatingSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState('');
  const [editingReview, setEditingReview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch reviews and ratings on mount
  const fetchReviews = useCallback(async () => {
    try {
      const response = await axios.get(`${REVIEW_RATINGS_BASE}/reviews/${movieId}`);
      setReviews(response.data.reviews || []);

      // Find current user's review
      if (currentUserId) {
        const myReview = response.data.reviews?.find((r: Review) => r.userId === currentUserId);
        if (myReview) {
          setUserReview(myReview.review);
        }
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  }, [movieId, currentUserId]);

  const fetchRatings = useCallback(async () => {
    try {
      const response = await axios.get(`${REVIEW_RATINGS_BASE}/ratings/movie/${movieId}`);
      setAverageRating(response.data.averageRating || 0);
      setRatingCount(response.data.count || 0);

      // Find current user's rating
      if (currentUserId) {
        const myRating = response.data.ratings?.find((r: Rating) => r.userId === currentUserId);
        if (myRating) {
          setUserRating(myRating.rating);
        }
      }
    } catch (err) {
      console.error('Error fetching ratings:', err);
    }
  }, [movieId, currentUserId]);

  useEffect(() => {
    fetchReviews();
    fetchRatings();
  }, [fetchReviews, fetchRatings]);

  const handleSubmitRating = async (rating: number) => {
    if (!currentUserId) {
      setError('Please login to rate this movie');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await axios.post(`${REVIEW_RATINGS_BASE}/ratings`, {
        userId: currentUserId,
        movieId,
        rating
      });

      setUserRating(rating);
      setSuccess('Rating submitted successfully!');
      setTimeout(() => setSuccess(''), 3000);

      // Refresh ratings
      await fetchRatings();
    } catch (err: unknown) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Failed to submit rating';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!currentUserId) {
      setError('Please login to write a review');
      return;
    }

    if (!userReview.trim()) {
      setError('Review cannot be empty');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await axios.post(`${REVIEW_RATINGS_BASE}/reviews`, {
        userId: currentUserId,
        movieId,
        review: userReview
      });

      setSuccess('Review submitted successfully!');
      setEditingReview(false);
      setTimeout(() => setSuccess(''), 3000);

      // Refresh reviews
      await fetchReviews();
    } catch (err: unknown) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Failed to submit review';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!currentUserId || !window.confirm('Are you sure you want to delete your review?')) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${REVIEW_RATINGS_BASE}/reviews/${movieId}/user/${currentUserId}`);

      setUserReview('');
      setSuccess('Review deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);

      await fetchReviews();
    } catch (err: unknown) {
      const errorMessage = axios.isAxiosError(err)
        ? err.response?.data?.error || err.message
        : 'Failed to delete review';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const hasUserReview = currentUserId && reviews.some(r => r.userId === currentUserId);

  return (
    <div className="space-y-8 font-sans">
      {/* Rating Summary */}
      <Card className="bg-white border border-border shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-border py-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-800">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            Ratings & Reviews
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Average Rating Display */}
          <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="text-center min-w-[100px]">
              <div className="text-5xl font-extrabold text-slate-900">{averageRating.toFixed(1)}</div>
              <div className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wide">out of 5</div>
            </div>
            <div className="flex-1 border-l border-slate-200 pl-6">
              <StarRating rating={averageRating} readonly size="md" />
              <p className="text-sm font-medium text-slate-500 mt-2">
                Based on {ratingCount} rating{ratingCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {/* User Rating Section */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 mb-3">Your Rating</h3>
            {currentUserId ? (
              <div className="space-y-2">
                <StarRating
                  rating={userRating}
                  onRatingChange={handleSubmitRating}
                  size="lg"
                />
                {userRating > 0 && (
                  <p className="text-sm font-medium text-slate-600">
                    You rated this movie <span className="font-bold text-primary">{userRating} stars</span>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">Login to rate this movie</p>
            )}
          </div>

          {/* Messages */}
          {error && (
            <Alert variant="destructive" className="bg-red-50 border-red-100 rounded-xl">
              <AlertDescription className="text-red-600 font-medium">{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="bg-green-50 border-green-100 rounded-xl">
              <AlertDescription className="text-green-600 font-medium">{success}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Review Section */}
      <Card className="bg-white border border-border shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-border py-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2 text-slate-800">
            <MessageSquare className="w-5 h-5 text-primary" />
            Community Reviews
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Write Review Section */}
          {currentUserId && (
            <div className="space-y-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-700">Your Review</h3>
                {hasUserReview && !editingReview && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 border-border bg-white text-slate-600 hover:text-primary hover:bg-slate-50"
                      onClick={() => setEditingReview(true)}
                    >
                      <Edit2 className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 border-border bg-white text-slate-600 hover:text-destructive hover:bg-red-50"
                      onClick={handleDeleteReview}
                      disabled={loading}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                )}
              </div>

              {(!hasUserReview || editingReview) ? (
                <div className="space-y-3">
                  <textarea
                    className="w-full p-4 bg-white border border-border rounded-xl text-sm text-slate-700 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                    rows={4}
                    placeholder="Share your thoughts about this movie..."
                    value={userReview}
                    onChange={(e) => setUserReview(e.target.value)}
                  />
                  <div className="flex gap-3 justify-end">
                    {editingReview && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-border text-slate-600 hover:bg-slate-100"
                        onClick={() => {
                          setEditingReview(false);
                          fetchReviews(); // Reset to original review
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      size="sm"
                      className="bg-primary hover:bg-slate-800 text-white font-semibold shadow-sm px-6"
                      onClick={handleSubmitReview}
                      disabled={loading || !userReview.trim()}
                    >
                      {loading ? 'Submitting...' : hasUserReview ? 'Update Review' : 'Post Review'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-600 p-4 bg-white rounded-xl border border-slate-200 italic leading-relaxed">
                  &quot;{userReview}&quot;
                </div>
              )}
            </div>
          )}

          {!currentUserId && (
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-500 text-center font-medium">
              Please login to share your review
            </div>
          )}

          <Separator className="bg-slate-100" />

          {/* Reviews List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              All Reviews <Badge variant="secondary" className="bg-slate-100 text-slate-600">{reviews.length}</Badge>
            </h3>

            {reviews.length === 0 ? (
              <div className="text-center py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No reviews yet. Be the first to share your thoughts!</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="p-5 bg-white border border-border rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200">
                          <User className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {review.userId === currentUserId ? 'You' : 'Reviewer'}
                          </p>
                          <p className="text-xs text-slate-400 font-medium">
                            {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      {review.userId === currentUserId && (
                        <Badge variant="outline" className="text-xs border-primary/20 text-primary bg-primary/5">Your Review</Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed pl-[52px]">
                      {review.review}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}