import { Link } from 'react-router-dom'
import { MapPin, Star, Navigation } from 'lucide-react'

export function cleanDescription(value) {
  return String(value || '').replace(/<br>/gi, ' ')
}

export default function TouristCard({ place, category = 'Tourist place' }) {
  const name = place.name || place.place_name || 'Unknown place'
  const description = cleanDescription(place.description || place.details || '')
  const rating = place.rating
  const image = place.image
  const mapUrl = place.map_url
  return (
    <article className="tourist-card">
      <div className="card-image">
        {image ? <img src={image} alt={name} /> : <div className="image-placeholder"><MapPin /></div>}
        <span className="category-pill">{category}</span>
      </div>
      <div className="card-body">
        <h3>{name}</h3>
        {description && <p>{description}</p>}
        <div className="card-meta">
          {rating && rating !== 'N/A' && <span><Star size={15} fill="currentColor" /> {rating}</span>}
        </div>
        <div className="card-actions">
          <Link to={`/place/${encodeURIComponent(name)}?category=${encodeURIComponent(category)}`}>View details</Link>
          {mapUrl && mapUrl !== '#' ? <a href={mapUrl} target="_blank" rel="noreferrer"><Navigation size={15} /> Map</a> : null}
        </div>
      </div>
    </article>
  )
}
