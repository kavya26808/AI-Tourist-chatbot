import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import TouristCard from '../components/TouristCard'
import { chat } from '../services/backend'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

const categories = ['Beaches', 'Restaurants', 'Cafes', 'Temples', 'Parks', 'Museums', 'Hospitals', 'Theatres', 'Pubs']

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const initial = params.get('category') || 'Beaches'
  const [category, setCategory] = useState(initial)
  const [search, setSearch] = useState('')
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { language } = useLanguage()

  const load = async (selected = category) => {
    setLoading(true); setError('')
    try {
      const query = search.trim() ? `${selected} near ${search.trim()}` : `popular ${selected} in Vizag`
      const data = await chat(query, language, query)
      setPlaces((data.recommendations || []).filter((item) => item.name))
    } catch { setError(translate('Could not connect to the backend.', language)) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    load(category)
  }, [category, language])

  const selectCategory = (name) => {
    setCategory(name)
    setParams({ category: name })
  }

  return (
    <main className="page page-explore">
      <div className="page-heading"><span>{translate('Curated for Vizag', language)}</span><h1>{translate('Explore tourist places', language)}</h1></div>
      <div className="explore-toolbar">
        <div className="category-tabs">{categories.map((item) => <button className={category === item ? 'active' : ''} onClick={() => selectCategory(item)} key={item}>{translate(item, language)}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); load(category) }}>
          <Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={translate('Search area or place', language)} />
          <button type="submit">{translate('Search', language)}</button>
        </form>
      </div>
      {loading ? <div className="loading-state"><span />{translate('Loading places…', language)}</div>
        : error ? <div className="error-state">{error}</div>
        : places.length ? <div className="card-grid">{places.map((place, i) => <TouristCard key={`${place.name}-${i}`} place={place} category={category} />)}</div>
        : <div className="empty-state">{translate('No places returned for this search. Try another category or area.', language)}</div>}
    </main>
  )
}
