
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Helmet } from 'react-helmet-async'
import { FaStar, FaRegStar } from 'react-icons/fa'

import Header from '../components/Header'
import Footer from '../components/Footer'

import {
  getReviews,
  createReview,
  type Review,
} from '../api/reviews'

import './Reviews.css'

function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getReviews()
      .then(setReviews)
      .catch(() => {
        setLoadError('Nu s-au putut încărca recenziile.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const total = reviews.length

  const average =
    total > 0
      ? reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / total
      : 0

  const ratingLabels = [
    'Selectează numărul de stele',
    'Foarte nemulțumit',
    'Nemulțumit',
    'Satisfăcător',
    'Foarte bine',
    'Excelent',
  ]

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    setMessage('')
    setError('')

    if (name.trim().length < 2) {
      setError('Introdu un nume valid.')
      return
    }

    if (rating < 1 || rating > 5) {
      setError('Selectează numărul de stele.')
      return
    }

    if (comment.trim().length < 5) {
      setError('Recenzia trebuie să conțină minimum 5 caractere.')
      return
    }

    try {
      setSubmitting(true)

      const result = await createReview({
        name: name.trim(),
        rating,
        comment: comment.trim(),
      })

      setReviews((previous) => [
        result.review,
        ...previous,
      ])

      setName('')
      setRating(0)
      setHoverRating(0)
      setComment('')

      setMessage(
        'Îți mulțumim! Recenzia ta a fost publicată cu succes.'
      )
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'A apărut o eroare. Încearcă din nou.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  function renderStars(value: number) {
    return [1, 2, 3, 4, 5].map((star) =>
      star <= Math.round(value) ? (
        <FaStar key={star} />
      ) : (
        <FaRegStar key={star} />
      )
    )
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString('ro-MD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <>
      <Helmet>
        <title>
          Recenzii clienți | MaryGold by Ana Massage Chișinău
        </title>

        <meta
          name="description"
          content="Descoperă recenziile clienților MaryGold by Ana Massage din Chișinău și împărtășește experiența ta."
        />

        <link
          rel="canonical"
          href="https://marygold.md/recenzii"
        />
      </Helmet>

      <Header />

      <main className="reviewsPage">

        {/* INTRODUCERE */}

        <section className="reviewsHero">
          <span className="reviewsEyebrow">
            ✣ RECENZII ȘI EXPERIENȚE
          </span>

          <h1>Părerea ta contează</h1>

          <p>
            Fiecare experiență este unică. Descoperă părerile
            clienților MaryGold by Ana Massage și
            împărtășește-ne propria experiență.
          </p>

          <a href="#write-review" className="primaryBtn">
            Lasă o recenzie
          </a>
        </section>

        <div className="reviewsContainer">

          {/* STATISTICI */}

          <section className="reviewsOverview">

            <div className="reviewsAverage">
              <span>Evaluarea clienților</span>

              <strong>
                {loading || loadError || total === 0
                  ? '—'
                  : average.toFixed(1)}
              </strong>

              <div
                className="reviewsStars"
                aria-label={`Evaluare medie: ${average.toFixed(1)} din 5`}
              >
                {renderStars(average)}
              </div>

              <p>
                {loading
                  ? 'Se încarcă...'
                  : loadError
                    ? 'Date indisponibile'
                    : `${total} ${total === 1 ? 'recenzie' : 'recenzii'}`}
              </p>
            </div>

            <div className="reviewsDistribution">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviews.filter(
                  (review) => review.rating === star
                ).length

                const percentage =
                  total > 0 ? (count / total) * 100 : 0

                return (
                  <div
                    className="reviewsDistributionRow"
                    key={star}
                  >
                    <span>
                      {star} <FaStar />
                    </span>

                    <div className="reviewsProgress">
                      <div
                        className="reviewsProgressFill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <span>{count}</span>
                  </div>
                )
              })}
            </div>

          </section>

          <div className="reviewsLayout">

            {/* LISTA RECENZIILOR */}

            <section className="reviewsListSection">
              <div className="reviewsSectionHeading">
                <span>EXPERIENȚE REALE</span>
                <h2>Recenziile clienților</h2>
                <p>
                  Descoperă experiențele împărtășite de
                  vizitatorii noștri.
                </p>
              </div>

              {loading && (
                <div className="reviewsEmpty">
                  Se încarcă recenziile...
                </div>
              )}

              {loadError && (
                <div className="reviewsEmpty" role="alert">
                  {loadError}
                </div>
              )}

              {!loading && !loadError && total === 0 && (
                <div className="reviewsEmpty">
                  <FaRegStar size={36} />

                  <h3>Încă nu există recenzii</h3>

                  <p>
                    Fii prima persoană care își împărtășește
                    experiența la MaryGold.
                  </p>
                </div>
              )}

              <div className="reviewsList">
                {reviews.map((review) => (
                  <article
                    className="reviewCard"
                    key={review.id}
                  >
                    <div className="reviewCardHeader">

                      <div className="reviewAvatar">
                        {review.name.charAt(0).toUpperCase()}
                      </div>

                      <div className="reviewAuthor">
                        <h3>{review.name}</h3>

                        <div
                          className="reviewsStars"
                          aria-label={`${review.rating} din 5 stele`}
                        >
                          {renderStars(review.rating)}
                        </div>
                      </div>

                      <time dateTime={review.createdAt}>
                        {formatDate(review.createdAt)}
                      </time>

                    </div>

                    <p className="reviewComment">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* FORMULARUL */}

            <section
              id="write-review"
              className="reviewFormSection"
            >
              <div className="reviewFormCard">

                <span className="reviewsEyebrow">
                  EXPERIENȚA TA
                </span>

                <h2>Lasă o recenzie</h2>

                <p>
                  Feedbackul tău ne ajută să îmbunătățim
                  experiența oferită clienților noștri.
                </p>

                <form
                  className="reviewForm"
                  onSubmit={handleSubmit}
                >
                  <label htmlFor="review-name">
                    Numele tău
                  </label>

                  <input
                    id="review-name"
                    type="text"
                    placeholder="Introdu numele tău"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={80}
                    required
                  />

                  <label id="rating-label">
                    Cum a fost experiența ta?
                  </label>

                  <div
                    className="reviewRatingInput"
                    role="group"
                    aria-labelledby="rating-label"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} din 5 stele`}
                        aria-pressed={rating === star}
                        className={
                          star <= (hoverRating || rating)
                            ? 'reviewStarButton active'
                            : 'reviewStarButton'
                        }
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => setRating(star)}
                      >
                        {star <= (hoverRating || rating) ? (
                          <FaStar />
                        ) : (
                          <FaRegStar />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="reviewRatingLabel">
                    {ratingLabels[hoverRating || rating]}
                  </div>

                  <label htmlFor="review-comment">
                    Recenzia ta
                  </label>

                  <textarea
                    id="review-comment"
                    placeholder="Povestește-ne despre experiența ta la MaryGold..."
                    value={comment}
                    onChange={(e) =>
                      setComment(e.target.value)
                    }
                    minLength={5}
                    maxLength={1000}
                    rows={6}
                    required
                  />

                  <span className="reviewCharacterCount">
                    {comment.length}/1000
                  </span>

                  {error && (
                    <div className="reviewError" role="alert">
                      {error}
                    </div>
                  )}

                  {message && (
                    <div className="reviewSuccess" role="status">
                      {message}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="reviewSubmitButton"
                    disabled={submitting || loading || !!loadError}
                  >
                    {submitting
                      ? 'Se publică recenzia...'
                      : 'Publică recenzia'}
                  </button>

                  <p className="reviewFormNote">
                    Numele, evaluarea și comentariul tău
                    vor fi afișate public pe website.
                    Te rugăm să nu incluzi date personale
                    sensibile în recenzie.
                  </p>

                </form>
              </div>
            </section>

          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}

export default Reviews
