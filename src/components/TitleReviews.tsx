import { useEffect, useState, type FormEvent } from 'react'
import { loadTitleReviews, reviewsConfigured, submitTitleReview } from '../lib/reviews'
import type { TitleReviewSummary } from '../lib/reviews'

type Props = {
  titleId: string
  titleName: string
}

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.startsWith('Shared reviews are not configured')) {
    return error.message
  }
  if (error instanceof Error && error.message.startsWith('The Supabase review schema is missing')) {
    return error.message
  }
  return fallback
}

export function TitleReviews({ titleId, titleName }: Props) {
  const [summary, setSummary] = useState<TitleReviewSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [rating, setRating] = useState<number | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [review, setReview] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<
    'idle' | 'rating-required' | 'review-invalid' | 'success' | 'error'
  >('idle')
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    loadTitleReviews(titleId)
      .then((result) => {
        if (active) setSummary(result)
      })
      .catch((error: unknown) => {
        if (active) setLoadError(errorMessage(error, 'Community reviews could not be loaded. Please try again.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [titleId, loadAttempt])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (rating === null) {
      setSubmitStatus('rating-required')
      return
    }
    if (review.trim().length < 8) {
      setSubmitStatus('review-invalid')
      return
    }

    setSubmitting(true)
    setSubmitStatus('idle')
    setSubmitError('')
    try {
      await submitTitleReview(titleId, { rating, review, displayName })
      setRating(null)
      setDisplayName('')
      setReview('')
      form.reset()
      setSubmitStatus('success')

      try {
        setSummary(await loadTitleReviews(titleId))
        setLoadError('')
      } catch (error) {
        setLoadError(errorMessage(error, 'Your review was sent, but the latest reviews could not be refreshed.'))
      }
    } catch (error) {
      setSubmitStatus('error')
      setSubmitError(errorMessage(error, 'Your review could not be posted. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="title-reviews" aria-labelledby="title-reviews-heading">
      <div className="reviews-heading">
        <div>
          <p className="reviews-eyebrow">Community</p>
          <h3 id="title-reviews-heading">Ratings &amp; reviews</h3>
        </div>
        {summary && summary.total > 0 && (
          <p className="reviews-average">
            <span aria-hidden="true">★</span> {summary.average.toFixed(1)} / 5
            <span className="reviews-total">
              {summary.total} {summary.total === 1 ? 'review' : 'reviews'}
            </span>
          </p>
        )}
      </div>

      {loading ? (
        <p className="reviews-message" role="status">Loading community reviews...</p>
      ) : loadError ? (
        <div className="reviews-load-error" role="status">
          <p className="reviews-message reviews-message-error">{loadError}</p>
          {reviewsConfigured && (
            <button type="button" className="review-retry" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
              Try again
            </button>
          )}
        </div>
      ) : summary?.total === 0 ? (
        <p className="reviews-message">No reviews yet. Be the first to share what you thought.</p>
      ) : (
        <ul className="review-list">
          {summary?.reviews.map((item) => (
            <li className="review-card" key={item.id}>
              <div className="review-card-heading">
                <strong>{item.display_name}</strong>
                <time dateTime={item.created_at}>
                  {new Date(item.created_at).toLocaleDateString()}
                </time>
              </div>
              <p className="review-card-rating" aria-label={`${item.rating} out of 5 stars`}>
                <span aria-hidden="true">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</span>
              </p>
              <p className="review-card-copy">{item.review}</p>
            </li>
          ))}
        </ul>
      )}

      {summary && summary.total > summary.reviews.length && (
        <p className="reviews-more">Showing the latest {summary.reviews.length} of {summary.total} reviews.</p>
      )}

      <form className="review-form" onSubmit={onSubmit}>
        <h4>Leave a review for {titleName}</h4>
        <fieldset className="review-rating">
          <legend>Your rating <span aria-hidden="true">*</span></legend>
          <div
            className="review-stars"
            role="group"
            aria-label="Choose a rating from 1 to 5 stars"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                type="button"
                key={value}
                className={rating !== null && value <= rating ? 'is-selected' : ''}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                aria-pressed={rating === value}
                onClick={() => {
                  setRating(value)
                  setSubmitStatus('idle')
                }}
              >
                <span aria-hidden="true">★</span>
              </button>
            ))}
          </div>
        </fieldset>
        <label className="review-name">
          Display name <span>(optional)</span>
          <input
            value={displayName}
            onChange={(event) => {
              setDisplayName(event.target.value)
              setSubmitStatus('idle')
            }}
            maxLength={40}
            placeholder="Anonymous"
            autoComplete="nickname"
          />
        </label>
        <label className="review-text">
          Your review
          <textarea
            value={review}
            onChange={(event) => {
              setReview(event.target.value)
              setSubmitStatus('idle')
            }}
            minLength={8}
            maxLength={1000}
            rows={4}
            placeholder={`What did you think of ${titleName}?`}
            required
          />
        </label>
        <div className="review-form-footer">
          <p>Reviews are public and can be submitted without an account.</p>
          <button type="submit" className="solid-button" disabled={submitting || !reviewsConfigured}>
            {submitting ? 'Posting...' : 'Post review'}
          </button>
        </div>
        {submitStatus === 'rating-required' && (
          <p className="review-submit-message is-error" role="alert">Choose a star rating before posting.</p>
        )}
        {submitStatus === 'review-invalid' && (
          <p className="review-submit-message is-error" role="alert">
            Your review must contain at least 8 non-space characters.
          </p>
        )}
        {submitStatus === 'success' && (
          <p className="review-submit-message is-success" role="status">Your review has been posted. Thanks for sharing!</p>
        )}
        {submitStatus === 'error' && (
          <p className="review-submit-message is-error" role="alert">{submitError}</p>
        )}
      </form>
    </section>
  )
}
