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
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card className="bg-black/50 border-gray-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-white">
            <Star className="w-5 h-5 text-yellow-500" />
            Ratings & Reviews
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Average Rating Display */}
          <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-lg">
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-500">{averageRating.toFixed(1)}</div>
              <div className="text-xs text-gray-400">out of 5</div>
            </div>
            <div className="flex-1">
              <StarRating rating={averageRating} readonly size="md" />
              <p className="text-sm text-gray-400 mt-1">{ratingCount} rating{ratingCount !== 1 ? 's' : ''}</p>
            </div>
          </div>

          <Separator className="bg-gray-700" />

          {/* User Rating Section */}
          <div>
            <h3 className="text-sm font-semibold mb-2 text-white">Your Rating</h3>
            {currentUserId ? (
              <div className="space-y-2">
                <StarRating
                  rating={userRating}
                  onRatingChange={handleSubmitRating}
                  size="lg"
                />
                {userRating > 0 && (
                  <p className="text-xs text-gray-400">
                    You rated this movie {userRating} out of 5 stars
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Login to rate this movie</p>
            )}
          </div>

          {/* Messages */}
          {error && (
            <Alert variant="destructive" className="bg-red-950/30 border-red-900">
              <AlertDescription className="text-red-400">{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="bg-green-950/30 border-green-900">
              <AlertDescription className="text-green-400">{success}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Review Section */}
      <Card className="bg-black/50 border-gray-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-white">
            <MessageSquare className="w-5 h-5 text-blue-400" />
            Reviews
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Write Review Section */}
          {currentUserId && (
            <div className="space-y-3 p-4 bg-gray-800/50 rounded-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Your Review</h3>
                {hasUserReview && !editingReview && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gray-700 text-white hover:bg-gray-800"
                      onClick={() => setEditingReview(true)}
                    >
                      <Edit2 className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gray-700 text-white hover:bg-gray-800"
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
                <>
                  <textarea
                    className="w-full p-3 bg-black/50 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    rows={4}
                    placeholder="Share your thoughts about this movie..."
                    value={userReview}
                    onChange={(e) => setUserReview(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold"
                      onClick={handleSubmitReview}
                      disabled={loading || !userReview.trim()}
                    >
                      {loading ? 'Submitting...' : hasUserReview ? 'Update Review' : 'Submit Review'}
                    </Button>
                    {editingReview && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-700 text-white hover:bg-gray-800"
                        onClick={() => {
                          setEditingReview(false);
                          fetchReviews(); // Reset to original review
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-sm text-gray-300 p-3 bg-black/50 rounded border border-gray-700">
                  {userReview}
                </div>
              )}
            </div>
          )}

          {!currentUserId && (
            <div className="p-4 bg-gray-800/50 rounded-lg text-sm text-gray-400 text-center">
              Login to write a review
            </div>
          )}

          <Separator className="bg-gray-700" />

          {/* Reviews List */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">
              All Reviews ({reviews.length})
            </h3>

            {reviews.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                No reviews yet. Be the first to review this movie!
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="p-4 bg-black/50 border border-gray-700 rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-yellow-500" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {review.userId === currentUserId ? 'You' : 'User'}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {review.userId === currentUserId && (
                        <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-500">Your Review</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-300">{review.review}</p>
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