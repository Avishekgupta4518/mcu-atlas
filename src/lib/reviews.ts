export type TitleReview = {
  id: string
  rating: number
  review: string
  display_name: string
  created_at: string
}

export type TitleReviewSummary = {
  average: number
  total: number
  reviews: TitleReview[]
}

export type NewTitleReview = {
  rating: number
  review: string
  displayName: string
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '')
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const reviewsConfigured = Boolean(supabaseUrl && supabaseAnonKey)

function requestError(response: Response, action: string): Error {
  if (response.status === 404) {
    return new Error(
      "The Supabase review schema is missing. Run supabase/schema.sql in this project's SQL Editor, then reload the app.",
    )
  }
  return new Error(`${action} failed (${response.status}).`)
}

function getCredentials() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Shared reviews are not configured. Add the Supabase URL and anonymous key to the app environment.')
  }
  return { url: supabaseUrl, key: supabaseAnonKey }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseReview(value: unknown): TitleReview {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.rating !== 'number' ||
    !Number.isInteger(value.rating) ||
    value.rating < 1 ||
    value.rating > 5 ||
    typeof value.review !== 'string' ||
    typeof value.display_name !== 'string' ||
    typeof value.created_at !== 'string' ||
    Number.isNaN(Date.parse(value.created_at))
  ) {
    throw new Error('The review service returned invalid review data.')
  }
  return {
    id: value.id,
    rating: value.rating,
    review: value.review,
    display_name: value.display_name,
    created_at: value.created_at,
  }
}

export async function loadTitleReviews(titleId: string): Promise<TitleReviewSummary> {
  const { url, key } = getCredentials()
  const response = await fetch(`${url}/rest/v1/rpc/get_title_review_summary`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ p_title_id: titleId }),
  })
  if (!response.ok) throw requestError(response, 'Loading reviews')

  const result: unknown = await response.json()
  if (
    !isRecord(result) ||
    typeof result.average !== 'number' ||
    result.average < 0 ||
    result.average > 5 ||
    typeof result.total !== 'number' ||
    !Number.isInteger(result.total) ||
    result.total < 0 ||
    !Array.isArray(result.reviews)
  ) {
    throw new Error('The review service returned an invalid summary.')
  }
  return {
    average: result.average,
    total: result.total,
    reviews: result.reviews.map(parseReview),
  }
}

export async function submitTitleReview(titleId: string, review: NewTitleReview): Promise<void> {
  const { url, key } = getCredentials()
  const response = await fetch(`${url}/rest/v1/title_reviews`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      title_id: titleId,
      rating: review.rating,
      review: review.review.trim(),
      display_name: review.displayName.trim() || 'Anonymous',
    }),
  })
  if (!response.ok) throw requestError(response, 'Submitting review')
}
