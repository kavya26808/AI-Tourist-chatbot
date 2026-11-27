import { useState } from 'react'
import { WalletCards, ArrowRight } from 'lucide-react'
import TouristCard from '../components/TouristCard'
import { chat } from '../services/backend'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

export default function Budget() {
  const [budget, setBudget] = useState('500')
  const [places, setPlaces] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const { language } = useLanguage()

  const search = async (value = budget) => {
    setLoading(true); setMessage(''); setPlaces([])
    try {
      const data = await chat(`I have a budget of ₹${value}. Suggest affordable places to visit in Vizag`, language)
      const cards = (data.recommendations || []).filter((item) => item.name)
      setPlaces(cards)
      const plain = (data.recommendations || []).find((item) => item.message)
      if (!cards.length && plain) setMessage(plain.message)
    } catch { setMessage(translate('Could not connect to the backend.', language)) }
    finally { setLoading(false) }
  }

  return (
    <main className="page budget-page">
      <div className="budget-hero"><span><WalletCards /></span><div><span>{translate('Plan within your range', language)}</span><h1>{translate('Explore Vizag by budget', language)}</h1><p>{translate('Suggestions are retrieved from the existing backend recommendation logic.', language)}</p></div></div>
      <div className="budget-panel">
        <label>{translate('Enter budget (₹)', language)}<input type="number" min="1" value={budget} onChange={(e) => setBudget(e.target.value)} /></label>
        <div className="budget-options">{['100','500','1000','2000'].map((n) => <button className={budget === n ? 'active' : ''} onClick={() => {setBudget(n); search(n)}} key={n}>₹{Number(n).toLocaleString('en-IN')}</button>)}</div>
        <button className="primary-button" onClick={() => search()} disabled={loading}>{loading ? translate('Finding places…', language) : translate('Find recommendations', language)} <ArrowRight /></button>
      </div>
      {message && <div className="message-state">{message}</div>}
      {places.length > 0 && <div className="card-grid">{places.map((place, i) => <TouristCard place={place} category="Budget pick" key={i} />)}</div>}
    </main>
  )
}
