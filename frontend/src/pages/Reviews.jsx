import { useEffect, useState } from 'react'
import { topRatedPlaces } from '../services/backend'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

export default function Reviews() {
  const { language } = useLanguage()
  const [places, setPlaces] = useState([]); const [error, setError] = useState('')
  useEffect(() => { topRatedPlaces(20, language).then((d) => setPlaces(d.places || [])).catch(() => setError(translate('Could not connect to the backend.', language))) }, [language])
  return <main className="page"><div className="page-heading"><span>{translate('Community feedback', language)}</span><h1>{translate('Top rated places', language)}</h1></div>
    {error ? <div className="error-state">{error}</div> : places.length ? <div className="top-reviews">{places.map((p,i) => <article key={i}><b>{p.place_name}</b><span>★ {p.average_rating} · {p.review_count} {translate('reviews', language)}</span><Link to={`/place/${encodeURIComponent(p.place_name)}?category=${encodeURIComponent(p.category || '')}`}>{translate('View place', language)}</Link></article>)}</div> : <div className="empty-state">{translate('No submitted place reviews yet.', language)}</div>}
  </main>
}
