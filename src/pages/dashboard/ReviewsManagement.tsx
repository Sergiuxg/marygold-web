
import { useEffect, useState } from 'react'
import {
  FaStar,
  FaRegStar,
  FaTrashAlt,
  FaSearch,
  FaComments,
  FaSyncAlt,
} from 'react-icons/fa'

import {
  getReviews,
  deleteReview,
  type Review,
} from '../../api/reviews'

import './ReviewsManagement.css'

function ReviewsManagement() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadReviews() {
    try {
      setLoading(true)
      setError('')

      const result = await getReviews()
      setReviews(result)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Nu s-au putut încărca recenziile.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadReviews()
  }, [])

  // Statistici generale

  const total = reviews.length

  const average =
    total > 0
      ? reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / total
      : 0

  const fiveStars = reviews.filter(
    (review) => review.rating === 5
  ).length

  const lowRatings = reviews.filter(
    (review) => review.rating <= 2
  ).length

  // Căutare și filtrare

  const searchValue = search.trim().toLowerCase()

  const filteredReviews = reviews
    .filter((review) => {
      const matchesSearch =
        review.name.toLowerCase().includes(searchValue) ||
        review.comment.toLowerCase().includes(searchValue)

      const matchesRating =
        ratingFilter === 'all' ||
        review.rating === Number(ratingFilter)

      return matchesSearch && matchesRating
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          )

        case 'highest':
          return b.rating - a.rating

        case 'lowest':
          return a.rating - b.rating

        default:
          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          )
      }
    })

  // Ștergerea unei recenzii

  async function handleDelete(review: Review) {
    if (deletingId || loading) return

    const confirmed = window.confirm(
      `Sigur vrei să ștergi recenzia publicată de ${review.name}?\n\nAceastă acțiune este definitivă.`
    )

    if (!confirmed) return

    try {
      setDeletingId(review.id)
      setMessage('')
      setError('')

      await deleteReview(review.id)

      setReviews((previous) =>
        previous.filter((item) => item.id !== review.id)
      )

      setMessage('Recenzia a fost ștearsă cu succes.')
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Recenzia nu a putut fi ștearsă.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  function renderStars(rating: number) {
    return [1, 2, 3, 4, 5].map((star) =>
      star <= rating ? (
        <FaStar key={star} />
      ) : (
        <FaRegStar key={star} />
      )
    )
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString('ro-MD', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function resetFilters() {
    setSearch('')
    setRatingFilter('all')
    setSortBy('newest')
  }

  return (
    <div className="reviewsManagement">

      {/* TITLUL PAGINII */}

      <div className="rmPageHeader">
        <div>
          <h1>Gestionarea recenziilor</h1>

          <p>
            Vizualizează și administrează recenziile
            publicate de clienții MaryGold.
          </p>
        </div>

        <button
          type="button"
          className="rmRefreshButton"
          onClick={loadReviews}
          disabled={loading || deletingId !== null}
        >
          <FaSyncAlt className={loading ? 'rmSpinning' : ''} />
          Actualizează
        </button>
      </div>

      {/* STATISTICI */}

      <div className="rmStatsGrid">

        <div className="rmStatCard">
          <div className="rmStatIcon rmIconGold">
            <FaComments />
          </div>

          <span>Total recenzii</span>
          <strong>{loading ? '—' : total}</strong>
          <p>Recenzii publicate</p>
        </div>

        <div className="rmStatCard">
          <div className="rmStatIcon rmIconGold">
            <FaStar />
          </div>

          <span>Evaluare medie</span>
          <strong>
            {loading || total === 0
              ? '—'
              : `${average.toFixed(1)}/5`}
          </strong>

          <p>Evaluarea generală</p>
        </div>

        <div className="rmStatCard">
          <div className="rmStatIcon rmIconGreen">
            <FaStar />
          </div>

          <span>Recenzii de 5 stele</span>
          <strong>{loading ? '—' : fiveStars}</strong>
          <p>Evaluări excelente</p>
        </div>

        <div className="rmStatCard">
          <div className="rmStatIcon rmIconRed">
            <FaRegStar />
          </div>

          <span>Evaluări scăzute</span>
          <strong>{loading ? '—' : lowRatings}</strong>
          <p>Recenzii de 1–2 stele</p>
        </div>

      </div>

      {/* MESAJE */}

      {message && (
        <div className="rmSuccess" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="rmError" role="alert">
          {error}
        </div>
      )}

      {/* FILTRE */}

      <div className="rmFilters">

        <div className="rmSearch">
          <FaSearch />

          <input
            type="search"
            aria-label="Caută recenzii"
            placeholder="Caută după nume sau comentariu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          aria-label="Filtrează după evaluare"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
        >
          <option value="all">Toate evaluările</option>
          <option value="5">5 stele</option>
          <option value="4">4 stele</option>
          <option value="3">3 stele</option>
          <option value="2">2 stele</option>
          <option value="1">1 stea</option>
        </select>

        <select
          aria-label="Sortează recenziile"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Cele mai noi</option>
          <option value="oldest">Cele mai vechi</option>
          <option value="highest">Evaluare maximă</option>
          <option value="lowest">Evaluare minimă</option>
        </select>

        <button
          type="button"
          className="rmResetButton"
          onClick={resetFilters}
        >
          Resetează
        </button>

      </div>

      {/* TABELUL RECENZIILOR */}

      <section className="rmTableCard">

        <div className="rmTableHeader">
          <h2>Recenziile clienților</h2>

          <span>
            {filteredReviews.length} din {total} recenzii
          </span>
        </div>

        {loading ? (
          <div className="rmEmpty">
            Se încarcă recenziile...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="rmEmpty">
            <FaComments size={38} />

            <h3>
              {error
                ? 'Recenziile nu sunt disponibile'
                : 'Nu există recenzii'}
            </h3>

            <p>
              {error
                ? 'Încearcă să actualizezi lista.'
                : 'Nu au fost găsite recenzii pentru criteriile selectate.'}
            </p>
          </div>
        ) : (
          <div className="rmTableWrapper">
            <table className="rmTable">

              <thead>
                <tr>
                  <th>Client</th>
                  <th>Evaluare</th>
                  <th>Comentariu</th>
                  <th>Data publicării</th>
                  <th>Acțiuni</th>
                </tr>
              </thead>

              <tbody>
                {filteredReviews.map((review) => (
                  <tr key={review.id}>

                    <td>
                      <div className="rmClient">
                        <div className="rmAvatar">
                          {review.name.charAt(0).toUpperCase()}
                        </div>

                        <strong>{review.name}</strong>
                      </div>
                    </td>

                    <td>
                      <div
                        className="rmStars"
                        aria-label={`${review.rating} din 5 stele`}
                      >
                        {renderStars(review.rating)}
                      </div>

                      <span className="rmRatingValue">
                        {review.rating}/5
                      </span>
                    </td>

                    <td>
                      <p className="rmComment">
                        {review.comment}
                      </p>
                    </td>

                    <td>
                      <time
                        className="rmDate"
                        dateTime={review.createdAt}
                      >
                        {formatDate(review.createdAt)}
                      </time>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="rmDeleteButton"
                        disabled={deletingId !== null}
                        onClick={() => handleDelete(review)}
                        aria-label={`Șterge recenzia lui ${review.name}`}
                      >
                        <FaTrashAlt />

                        {deletingId === review.id
                          ? 'Se șterge...'
                          : 'Șterge'}
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

      <div className="rmInformation">
        <strong>Informație:</strong> Recenziile sunt publicate
        automat pe website. Ștergerea unei recenzii este
        definitivă. Evaluările și comentariile clienților
        nu pot fi modificate.
      </div>

    </div>
  )
}

export default ReviewsManagement
