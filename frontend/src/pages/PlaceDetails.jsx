import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Navigation, Star, Bus, Footprints, ExternalLink } from 'lucide-react'
import MapView from '../components/MapView'
import { placeDetails, transport, walking, getReviews, addReview } from '../services/backend'
import { useAuth, useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

const RIDE_SERVICES = [
  ['Rapido', 'https://www.rapido.bike/'],
  ['Ola', 'https://www.olacabs.com/'],
  ['Uber', 'https://www.uber.com/in/en/'],
]

export default function PlaceDetails() {
  const { name } = useParams()
  const [params] = useSearchParams()
  const category = params.get('category') || ''
  const { language } = useLanguage()
  const { user } = useAuth()
  const [details, setDetails] = useState(null)
  const [routeData, setRouteData] = useState({ buses: [], walking: [] })
  const [reviews, setReviews] = useState([])
  const [review, setReview] = useState({ rating: 5, review: '' })
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      placeDetails(name, category, language),
      transport(name, language),
      walking(name, language),
      getReviews(name, language),
    ]).then(([d, t, w, rv]) => {
      if (!active) return
      setDetails(d)
      setRouteData({ buses: t.buses || [], walking: w.walking || [] })
      setReviews(rv.reviews || [])
    }).catch((error) => {
      if (active) setMessage(error.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [name, category, language])

  const submitReview = async (e) => {
    e.preventDefault(); setMessage('')
    try {
      const data = await addReview({
        place_name: name, category, user_name: user?.username || 'Traveler',
        rating: Number(review.rating), review: review.review,
      })
      setMessage(data.message)
      if (data.success) setReviews((current) => [data.review, ...current])
    } catch { setMessage(translate('Could not connect to the backend.', language)) }
  }

  if (loading) return <main className="page loading-state"><span />{translate('Loading place details…', language)}</main>
  if (!details) return <main className="page empty-state">{translate('Place details are unavailable.', language)}</main>

  return (
    <main className="page details-page">
      <div className="details-hero">
        <div className="details-placeholder"><Navigation /></div>
        <div className="details-title"><span>{translate(category || 'Tourist place', language)}</span><h1>{details.name || name}</h1>
          {details.rating && details.rating !== 'N/A' && <p><Star size={16} fill="currentColor" /> {details.rating}</p>}
        </div>
      </div>
      <div className="details-layout">
        <section className="details-content">
          <h2>{translate('About', language)}</h2><p>{details.details || translate('No additional description is available in the backend.', language)}</p>
          {details.specialities?.length > 0 && <><h2>{translate('Specialities', language)}</h2><div className="tag-list">{details.specialities.map((item, i) => <span key={i}>{typeof item === 'string' ? item : JSON.stringify(item)}</span>)}</div></>}
          <div className="transport-grid">
            <div><h3><Bus /> {translate('APSRTC buses', language)}</h3>{routeData.buses.length ? routeData.buses.map((item, i) => <p key={i}>{item.route_no || translate('Bus', language)} {item.route || item.fare || ''}</p>) : <p>{translate('No route details returned.', language)}</p>}</div>
            <div><h3><Footprints /> {translate('Walking', language)}</h3>{routeData.walking.length ? routeData.walking.map((item, i) => <p key={i}>{item.walking_distance || ''} {item.walking_time || ''}</p>) : <p>{translate('No walking details returned.', language)}</p>}</div>
            <div>
              <h3><ExternalLink /> {translate('Ride services', language)}</h3>
              {RIDE_SERVICES.map(([service, href]) => (
                <a
                  key={service}
                  className="place-action ride-action ride-service-link"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${translate('Open official website', language)} ${service}`}
                >
                  <ExternalLink size={16} /> {service}
                </a>
              ))}
            </div>
          </div>
        </section>
        <aside className="details-side">
          {details.map_url && details.map_url !== '#' ? <a className="primary-button" href={details.map_url} target="_blank" rel="noreferrer"><Navigation /> {translate('Open navigation', language)}</a> : <button className="primary-button" disabled>{translate('Map URL unavailable', language)}</button>}
          <MapView height="280px" />
        </aside>
      </div>
      <section className="reviews-section">
        <h2>{translate('Reviews', language)}</h2>
        <form className="review-form" onSubmit={submitReview}>
          <label>{translate('Rating', language)}<select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} {translate('stars', language)}</option>)}</select></label>
          <textarea value={review.review} onChange={(e) => setReview({ ...review, review: e.target.value })} placeholder={translate('Share your experience', language)} required />
          <button type="submit">{translate('Submit review', language)}</button>{message && <p>{message}</p>}
        </form>
        <div className="review-list">{reviews.map((item, i) => <article key={i}><b>{item.user_name || translate('Traveler', language)}</b><span>★ {item.rating}</span><p>{item.review}</p></article>)}</div>
      </section>
    </main>
  )
}
