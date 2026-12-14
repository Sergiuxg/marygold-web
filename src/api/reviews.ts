const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export type Review = {
  id: string
  name: string
  rating: number
  comment: string
  createdAt: string
}

export type CreateReviewData = {
  name: string
  rating: number
  comment: string
}

export type ReviewStatistics = {
  total: number
  average: number
  distribution: {
    1: number
    2: number
    3: number
    4: number
    5: number
  }
}

export type CreateReviewResponse = {
  message: string
  review: Review
}

// Obținerea tuturor recenziilor
export async function getReviews(): Promise<Review[]> {
  const response = await fetch(`${API_URL}/reviews`)

  if (!response.ok) {
    throw new Error('Nu s-au putut încărca recenziile.')
  }

  return response.json()
}

// Publicarea unei recenzii
export async function createReview(
  data: CreateReviewData
): Promise<CreateReviewResponse> {
  const response = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(
      result.message || 'Nu s-a putut publica recenzia.'
    )
  }

  return result
}

// Obținerea statisticilor
export async function getReviewStatistics(): Promise<ReviewStatistics> {
  const response = await fetch(
    `${API_URL}/reviews/statistics`
  )

  if (!response.ok) {
    throw new Error('Nu s-au putut încărca statisticile.')
  }

  return response.json()
}

// Ștergerea unei recenzii
export async function deleteReview(id: string) {
  const token = localStorage.getItem('token')

  if (!token) {
    throw new Error('Autentifică-te din nou.')
  }

  const response = await fetch(
    `${API_URL}/reviews/${id}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  const result = await response.json()

  if (!response.ok) {
    throw new Error(
      result.message || 'Nu s-a putut șterge recenzia.'
    )
  }

  return result
}