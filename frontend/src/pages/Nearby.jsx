import { useState } from 'react'
import { LocateFixed, Search } from 'lucide-react'
import MapView from '../components/MapView'
import TouristCard from '../components/TouristCard'
import { chat } from '../services/backend'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

export default function Nearby() {
  const [coords, setCoords] = useState(null)
  const [area, setArea] = useState('')
  const [places, setPlaces] = useState([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const { language } = useLanguage()

  const locate = () => {
    if (!navigator.geolocation) { setStatus(translate('This browser does not support geolocation.', language)) ; return }
    setStatus(translate('Requesting browser location permission…', language))
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = { latitude: position.coords.latitude, longitude: position.coords.longitude }
        setCoords(point); setStatus(translate('Location received. Search a category or tourist place.', language))
      },
      () => setStatus(translate('Location permission was denied.', language))
    )
  }

  const search = async (event) => {
    event.preventDefault(); if (!area.trim()) return
    setLoading(true); setStatus('')
    try {
      const data = await chat(`tourist places near ${area.trim()}`, language)
      setPlaces((data.recommendations || []).filter((item) => item.name))
    } catch { setStatus(translate('Could not connect to the backend.', language)) }
    finally { setLoading(false) }
  }

  return (
    <main className="page nearby-page">
      <div className="page-heading"><span>{translate('Explore close to you', language)}</span><h1>{translate('Nearby places', language)}</h1></div>
      <div className="nearby-toolbar">
        <button onClick={locate}><LocateFixed /> {translate('Use my location', language)}</button>
        <form onSubmit={search}><Search /><input value={area} onChange={(e) => setArea(e.target.value)} placeholder={translate('Or enter an area, e.g. MVP', language)} /><button type="submit">{translate('Search', language)}</button></form>
      </div>
      {status && <div className="status-message">{status}</div>}
      <MapView center={coords ? [coords.latitude, coords.longitude] : [17.6868,83.2185]} places={places.map((p) => ({ ...p, latitude: p.latitude, longitude: p.longitude }))} />
      {loading ? <div className="loading-state"><span />{translate('Searching nearby…', language)}</div> :
        places.length ? <div className="card-grid nearby-results">{places.map((p,i) => <TouristCard place={p} key={i} />)}</div> : null}
    </main>
  )
}
