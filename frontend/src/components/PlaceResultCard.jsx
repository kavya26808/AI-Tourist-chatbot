import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bus, Footprints, Map, Info, MessageSquareText, Star, Volume2,
  LoaderCircle, ExternalLink, MapPin, Send, X,
} from 'lucide-react'
import {
  addReview, chat, getReviews, placeDetails, transport,
} from '../services/backend'
import { useAuth, useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

const ACTIONS = [
  { id: 'bus', label: 'Bus Details', Icon: Bus },
  { id: 'walking', label: 'Walk Details', Icon: Footprints },
  { id: 'details', label: 'Details', Icon: Info },
  { id: 'writeReview', label: 'Write Review', Icon: MessageSquareText },
  { id: 'reviews', label: 'View Reviews', Icon: MessageSquareText },
]

const HELP_DESK_HEADINGS = {
  bus: 'APSRTC Bus Details',
  details: 'Place Details',
  writeReview: 'Write a Review',
  reviews: 'Place Reviews',
}

function promptFor(action, placeName, language) {
  return `${translate(HELP_DESK_HEADINGS[action], language)}: ${placeName}`
}

function isPresent(value) {
  if (value === null || value === undefined) return false
  const text = String(value).trim()
  return text !== '' && !['n/a', 'na', 'none', 'null', 'not available', '-'].includes(text.toLowerCase())
}

function AnswerLine({ label, value, children }) {
  const { language } = useLanguage()
  if (!children && !isPresent(value)) return null
  return (
    <p className="helpdesk-answer-line"><strong>{translate(label, language)}:</strong> {children || String(value)}</p>
  )
}

function TransportAnswer({ records }) {
  const { language } = useLanguage()
  return (
    <div className="helpdesk-transport-records">
      {records.map((item, index) => (
        <article className="helpdesk-transport-record" key={`${item.route_no || item.route || index}-${index}`}>
          <h4>{records.length > 1 ? `${translate('Option', language)} ${index + 1}` : translate('Bus details', language)}</h4>
          <AnswerLine label="Route No." value={item.route_no} />
          <AnswerLine label="Route" value={item.route} />
          <AnswerLine label="From" value={item.start} />
          <AnswerLine label="To" value={item.end} />
          <AnswerLine label="Via" value={item.via} />
          <AnswerLine label="Approx. fare" value={item.fare} />
          <AnswerLine label="Journey time" value={item.time} />
          <AnswerLine label="Frequency" value={item.frequency} />
          <AnswerLine label="Timings" value={item.first_bus && item.last_bus ? `${item.first_bus} to ${item.last_bus}` : item.first_bus || item.last_bus} />
          <AnswerLine label="Get down at" value={item.alight_at} />
          <AnswerLine label="Direct bus" value={item.direct_bus} />
          <AnswerLine label="Last-mile tip" value={item.last_mile_tips} />
        </article>
      ))}
    </div>
  )
}

function ActionContent({ action, data, onClose, onReviewSubmit, review, setReview, reviewStatus, submitting }) {
  const { language } = useLanguage()
  if (action === 'writeReview') {
    return (
      <form className="place-review-form" onSubmit={onReviewSubmit}>
        <label>{translate('Your name', language)}
          <input type="text" value={review.user_name} onChange={(event) => setReview({ ...review, user_name: event.target.value })} required maxLength={80} placeholder={translate('Enter your name', language)} />
        </label>
        <label>{translate('Rating', language)}
          <span className="review-rating-control">
            <input type="range" min="1" max="5" step="1" value={review.rating} onChange={(event) => setReview({ ...review, rating: Number(event.target.value) })} />
            <output>{review.rating} / 5</output>
          </span>
        </label>
        <label>{translate('Your review', language)}
          <textarea value={review.review} onChange={(event) => setReview({ ...review, review: event.target.value })} required maxLength={1000} placeholder={translate('Share your experience', language)} />
        </label>
        {reviewStatus && <p className="place-action-status">{reviewStatus}</p>}
        <div className="place-review-actions">
          <button type="button" className="place-review-cancel" onClick={onClose}>{translate('Close', language)}</button>
          <button type="submit" className="place-review-submit" disabled={submitting || !review.user_name.trim() || !review.review.trim()}>
            <Send size={15} /> {submitting ? translate('Submitting…', language) : translate('Submit review', language)}
          </button>
        </div>
      </form>
    )
  }

  if (action === 'details') {
    return (
      <div className="place-detail-content">
        {data.details && <p className="place-detail-text">{data.details}</p>}
        {data.specialities?.length > 0 && <div className="place-specialities">
          {data.specialities.map((value, index) => <span key={`${value}-${index}`}>{value}</span>)}
        </div>}
        {!data.details && !data.specialities?.length && <p>{translate('No additional details are available for this place.', language)}</p>}
      </div>
    )
  }

  if (action === 'reviews') {
    return (
      <div className="place-reviews-content">
        {data.review_count > 0 && <p className="place-review-summary"><Star size={16} fill="currentColor" /> {data.average_rating} {translate('average rating', language)} · {data.review_count} {translate('reviews', language)}</p>}
        {data.reviews?.length ? data.reviews.map((item, index) => (
          <article className="place-review-item" key={`${item.created_at || item.user_name}-${index}`}>
            <div><b>{item.user_name || translate('Traveler', language)}</b><span>★ {item.rating}</span></div>
            <p>{item.review}</p>
            {item.visited_date && <small>{translate('Visited', language)} {item.visited_date}</small>}
          </article>
        )        ) : <p>{translate('No reviews have been submitted for this place yet.', language)}</p>}
      </div>
    )
  }

  const records = Array.isArray(data) ? data : []
  if (!records.length) {
    return <p className="place-action-empty">{translate('No bus details were returned for this place.', language)}</p>
  }
  return <TransportAnswer records={records} />
}

function HelpDeskDialog({
  action,
  placeName,
  data,
  loading,
  error,
  onClose,
  onReviewSubmit,
  review,
  setReview,
  reviewStatus,
  submitting,
  followUps,
  followUpText,
  setFollowUpText,
  onFollowUp,
  followUpLoading,
  onRetry,
}) {
  const { language } = useLanguage()
  return (
    <div className="helpdesk-overlay">
      <button className="helpdesk-backdrop" type="button" aria-label={translate('Close Help Desk', language)} onClick={onClose} />
      <section className="helpdesk-dialog" role="dialog" aria-modal="true" aria-labelledby="helpdesk-title">
        <header className="helpdesk-header">
          <h2 id="helpdesk-title">{translate('Vizag Help Desk', language)}</h2>
          <button type="button" aria-label={translate('Close Help Desk', language)} onClick={onClose}><X size={25} /></button>
        </header>
        <div className="helpdesk-content">
          <div className="helpdesk-prompt"><p>{promptFor(action, placeName, language)}</p></div>
          <section className="helpdesk-answer">
            <h3>{translate(HELP_DESK_HEADINGS[action], language)}</h3>
            {action === 'bus' && (
              <p className="helpdesk-note">
                {translate('These are saved bus records for this place, not GPS-matched directions. Live service status is not available.', language)}
              </p>
            )}
            {loading
              ? <p className="place-action-loading"><LoaderCircle size={16} /> {translate('Loading from backend…', language)}</p>
              : error
                ? <div className="place-action-error" role="alert"><p>{error}</p>{action === 'bus' && <button type="button" className="place-action-retry" onClick={onRetry}>{translate('Retry', language)}</button>}</div>
                : !data && action !== 'writeReview'
                  ? <p className="place-action-empty">{translate('No information was returned by the backend for this option.', language)}</p>
                  : <ActionContent
                    action={action}
                    data={data}
                    onClose={onClose}
                    onReviewSubmit={onReviewSubmit}
                    review={review}
                    setReview={setReview}
                    reviewStatus={reviewStatus}
                    submitting={submitting}
                  />}
          </section>
          {followUps.map((item, index) => (
            <div className="helpdesk-followup" key={`${item.query}-${index}`}>
              <div className="helpdesk-prompt"><p>{item.query}</p></div>
              <section className="helpdesk-answer">
                {item.error
                  ? <p className="place-action-error">{item.error}</p>
                  : item.recommendations.map((recommendation, resultIndex) => recommendation.message
                    ? <p key={resultIndex}>{recommendation.message}</p>
                    : recommendation.name
                      ? <article className="helpdesk-followup-place" key={resultIndex}>
                        <b>{recommendation.name}</b>
                        {recommendation.description && <p>{String(recommendation.description).replace(/<br\s*\/?>/gi, ' ')}</p>}
                        {recommendation.rating && recommendation.rating !== 'N/A' && <span>★ {recommendation.rating}</span>}
                      </article>
                      : null)}
                {!item.error && !item.recommendations.length && <p className="place-action-empty">{translate('The backend returned no additional information.', language)}</p>}
              </section>
            </div>
          ))}
        </div>
        <div className="helpdesk-input">
          <input
            value={followUpText}
            onChange={(event) => setFollowUpText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                onFollowUp()
              }
            }}
            placeholder={translate('Ask about place...', language)}
            aria-label={translate('Ask the Help Desk', language)}
          />
          <button type="button" onClick={onFollowUp} disabled={!followUpText.trim() || followUpLoading}>{followUpLoading ? translate('Sending…', language) : translate('Send', language)}</button>
        </div>
      </section>
    </div>
  )
}

export default function PlaceResultCard({ place, onSpeak }) {
  const { language } = useLanguage()
  const navigate = useNavigate()
  const name = place.name || place.place_name || translate('Tourist Place', language)
  const description = String(place.description || '').replace(/<br\s*\/?>/gi, ' ')
  const mapUrl = place.map_url && place.map_url !== '#'
    ? place.map_url
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${name}, Visakhapatnam`)}`
  const { user } = useAuth()
  const [openAction, setOpenAction] = useState('')
  const [actionData, setActionData] = useState({ language: '', values: {} })
  const currentActionData = actionData.language === language ? actionData.values : {}
  const [loadingAction, setLoadingAction] = useState('')
  const [actionError, setActionError] = useState('')
  const [review, setReview] = useState({ user_name: user?.username || '', rating: 5, review: '' })
  const [reviewStatus, setReviewStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const [followUps, setFollowUps] = useState([])
  const [followUpText, setFollowUpText] = useState('')
  const [followUpLoading, setFollowUpLoading] = useState(false)

  const openWalkingRoute = () => {
    const rawLatitude = place.latitude ?? place.lat
    const rawLongitude = place.longitude ?? place.lon ?? place.lng
    const latitude = Number(rawLatitude)
    const longitude = Number(rawLongitude)
    const destination = { name }
    if (rawLatitude !== undefined && rawLatitude !== null && rawLatitude !== ''
      && rawLongitude !== undefined && rawLongitude !== null && rawLongitude !== ''
      && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
      && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180) {
      destination.latitude = latitude
      destination.longitude = longitude
    }
    navigate('/map', { state: { navigationRequest: { destination, mode: 'walking' } } })
  }

  const toggleAction = async (action) => {
    setActionError('')
    setReviewStatus('')
    if (loadingAction === action) return
    const hasCachedData = Object.prototype.hasOwnProperty.call(currentActionData, action)
    if (openAction === action && (action === 'writeReview' || hasCachedData)) {
      setOpenAction('')
      return
    }
    setOpenAction(action)
    setFollowUps([])
    setFollowUpText('')
    if (action === 'writeReview' || hasCachedData) return

    setLoadingAction(action)
    try {
      let result
      if (action === 'bus') {
        const response = await transport(name, language)
        if (response.error) throw new Error(response.error)
        result = Array.isArray(response.buses) ? response.buses : []
      } else if (action === 'details') result = await placeDetails(name, '', language)
      else result = await getReviews(name, language)

      if (result?.success === false) throw new Error(result.message || `Could not load ${action} information.`)
      if (result?.error) throw new Error(result.error)
      setActionData((current) => ({
        language,
        values: current.language === language
          ? { ...current.values, [action]: result }
          : { [action]: result },
      }))
    } catch (error) {
      const message = action === 'bus'
        ? error.code === 'ECONNABORTED'
          ? translate('Bus details request timed out. Please retry.', language)
          : error.code === 'ERR_NETWORK'
            ? translate('I could not connect to the backend.', language)
            : translate('Could not load bus details. Please retry.', language)
        : error.message || `Could not load ${action} information.`
      setActionError(message)
    } finally {
      setLoadingAction('')
    }
  }

  const submitReview = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setReviewStatus('')
    setActionError('')
    try {
      const response = await addReview({
        place_name: name,
        category: '',
        user_name: review.user_name.trim() || user?.username || 'Traveler',
        rating: Number(review.rating),
        review: review.review.trim(),
      })
      if (!response.success) throw new Error(response.message || 'Review could not be submitted.')
      setReviewStatus(response.message || 'Review submitted.')
      setReview({ user_name: review.user_name, rating: 5, review: '' })
      if (response.summary) {
        setActionData((current) => ({
          language,
          values: {
            ...(current.language === language ? current.values : {}),
            reviews: { success: true, place_name: name, ...response.summary },
          },
        }))
      }
    } catch (error) {
      setReviewStatus(error.message || 'Review could not be submitted.')
    } finally {
      setSubmitting(false)
    }
  }

  const sendFollowUp = async () => {
    const query = followUpText.trim()
    if (!query || followUpLoading) return
    setFollowUpText('')
    setFollowUpLoading(true)
    try {
      const response = await chat(query, language, query)
      setFollowUps((current) => [...current, {
        query,
        recommendations: Array.isArray(response.recommendations) ? response.recommendations : [],
      }])
    } catch (error) {
      setFollowUps((current) => [...current, {
        query,
        recommendations: [],
        error: error.message || 'Could not reach the backend.',
      }])
    } finally {
      setFollowUpLoading(false)
    }
  }

  const speechText = place.speech_text || [name, description].filter(Boolean).join('. ')

  return (
    <article className="chat-place-card">
      {place.image && !imageFailed
        ? <img className="chat-place-image" src={place.image} alt={name} loading="lazy" onError={() => setImageFailed(true)} />
        : <div className="chat-place-image-placeholder"><MapPin size={34} /></div>}
      <div className="chat-place-body">
        <h3>{name}</h3>
        <div className="chat-place-badges">
          {isPresent(place.rating) && place.rating !== 'N/A' && <span className="place-rating"><Star size={16} fill="currentColor" /> {place.rating}</span>}
          <span className="place-type-badge">{translate('Tourist Place', language)}</span>
        </div>
        {description && <p className="chat-place-description">{description}</p>}
        <div className="chat-place-actions">
          <a className="place-action map-action" href={mapUrl} target="_blank" rel="noreferrer"><Map size={19} /> {translate('Open Maps', language)}</a>
          {ACTIONS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`place-action ${id}-action ${openAction === id ? 'selected' : ''}`}
              onClick={() => id === 'walking' ? openWalkingRoute() : toggleAction(id)}
              aria-expanded={openAction === id}
            >
              <Icon size={19} /> {translate(label, language)}
            </button>
          ))}
          {[
            ['Rapido', 'https://www.rapido.bike/'],
            ['Ola', 'https://www.olacabs.com/'],
            ['Uber', 'https://www.uber.com/in/en/'],
          ].map(([service, href]) => (
            <a key={service} className="place-action ride-action ride-service-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${translate('Open official website', language)} ${service}`}>
              <ExternalLink size={18} /> {service}
            </a>
          ))}
          <button type="button" className="place-action speak-action" onClick={() => onSpeak(speechText)}><Volume2 size={19} /> {translate('Speak', language)}</button>
        </div>
      </div>
      {openAction && <HelpDeskDialog
        action={openAction}
        placeName={name}
        data={currentActionData[openAction]}
        loading={loadingAction === openAction}
        error={actionError}
        onClose={() => setOpenAction('')}
        onReviewSubmit={submitReview}
        review={review}
        setReview={setReview}
        reviewStatus={reviewStatus}
        submitting={submitting}
        followUps={followUps}
        followUpText={followUpText}
        setFollowUpText={setFollowUpText}
        onFollowUp={sendFollowUp}
        followUpLoading={followUpLoading}
        onRetry={() => toggleAction(openAction)}
      />}
    </article>
  )
}
