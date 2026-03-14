import React from 'react';
import { MOVIES } from '../data/movies';

/**
 * LatestReviews Component
 * Displays the latest 5 reviews across all movies on the homepage
 */
function LatestReviews({ latestReviews }) {
  // Get movie title by ID
  const getMovieTitle = (movieId) => {
    const movie = MOVIES.find(m => m.id === movieId);
    return movie ? movie.title : movieId;
  };

  // Format date
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'Recent';
    }
  };

  // Get emoji for sentiment
  const getSentimentEmoji = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😞';
      default: return '😐';
    }
  };

  if (!latestReviews || latestReviews.length === 0) {
    return (
      <div className="latest-reviews-panel latest-reviews-empty">
        <h3 className="latest-reviews-title latest-reviews-title-centered">
          📝 Latest Community Reviews
        </h3>
        <p className="latest-reviews-empty-text">
          No reviews available yet. Be the first to share your thoughts!
        </p>
      </div>
    );
  }

  return (
    <div className="latest-reviews-panel">
      <h3 className="latest-reviews-title">
        📝 Latest Community Reviews
      </h3>
      
      <div className="latest-reviews-list">
        {latestReviews.map((review, index) => (
          <div key={review.id || index} className="latest-review-card">
            <div className="latest-review-header">
              <div className="latest-review-movie">
                <span className="latest-review-movie-title">
                  {getMovieTitle(review.movieId)}
                </span>
                <span className={`latest-review-sentiment latest-review-sentiment-${review.sentiment || 'neutral'}`}>
                  {getSentimentEmoji(review.sentiment)} {review.sentiment || 'neutral'}
                </span>
              </div>
              
              <div className="latest-review-meta">
                <span className="latest-review-rating">
                  ⭐ {(review.rating || 0).toFixed(1)}
                </span>
                <span>•</span>
                <span>{formatDate(review.createdAt)}</span>
              </div>
            </div>
            
            <p className="latest-review-text">
              "{review.reviewText}"
            </p>
          </div>
        ))}
      </div>
      
      <div className="latest-reviews-footer">
        <p className="latest-reviews-footer-text">
          💡 Click on any movie above to add your own review and see AI sentiment analysis!
        </p>
      </div>
    </div>
  );
}

export default LatestReviews; 
