import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Sparkles, Waves, Utensils, Landmark, Trees, Hospital, Building2, ArrowRight } from 'lucide-react'
import TouristCard from '../components/TouristCard'
import { chat, topRatedPlaces } from '../services/backend'
import { useLanguage } from '../context/AppContexts'

const categories = [
  ['Beaches', Waves], ['Restaurants', Utensils], ['Cafes', Sparkles],
  ['Temples', Landmark], ['Parks', Trees], ['Museums', Building2],
  ['Hospitals', Hospital],
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { language } = useLanguage()

  useEffect(() => {
    chat('popular beaches in Vizag', language)
      .then((data) => setFeatured((data.recommendations || []).filter((item) => item.name).slice(0, 6)))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false))
  }, [language])

  const submit = (event) => {
    event.prevent.preventDefault
  }

  const search = (event) => {
    event.preventDefault()
    if (query.trim()) navigate(`/chat?q=${encodeURIComponent(query)}`)
  }

  return (
    <main>
      <section className="hero-section">
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="eyebrow"><Sparkles size={16} /> AI-powered Vizag travel guide</span>
          <h1>Discover the soul of <em>Visakhapatnam</em></h1>
          <p>Beaches, hidden gems, food and local routes—all in one intelligent travel companion.</p>
          <form className="hero-search" onSubmit={search}>
            <Search size={20} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where would you like to explore in Vizag?" />
            <button type="submit">Explore</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="section-heading"><div><span>Explore by mood</span><h2>What are you looking for?</h2></div></div>
        <div className="category-grid">
          {categories.map(([name, Icon]) => (
            <button className="category-card" key={name} onClick={() => navigate(`/explore?category=${encodeURIComponent(name)}`)}>
              <span><Icon /></span><b>{name}</b><ArrowRight size={17} />
            </button>
          ))}
        </div>
      </section>

      <section className="section featured-section">
        <div className="section-heading">
          <div><span>Popular in Vizag</span><h2>Places worth discovering</h2></div>
          <button className="text-button" onClick={() => navigate('/explore')}>View all <ArrowRight size={16} /></button>
        </div>
        {loading ? <div className="skeleton-grid">{[1,2,3].map((n) => <div className="skeleton-card" key={n} />)}</div>
          : featured.length ? <div className="card-grid">{featured.map((place, i) => <TouristCard key={`${place.name}-${i}`} place={place} category="Beach" />)}</div>
          : <div className="empty-state">Popular places will appear here when the backend is available.</div>}
      </section>

      <section className="cta-section">
        <div><span>Need a plan?</span><h2>Ask the AI Tourist Assistant</h2><p>Get place suggestions, budgets and transport guidance based on the live backend.</p></div>
        <button onClick={() => navigate('/chat')}>Start chatting <ArrowRight /></button>
      </section>
    </main>
  )
}
