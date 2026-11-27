import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Bike, Bus, Car, Footprints, LoaderCircle, LocateFixed, MapPin, Navigation, Search, X,
} from 'lucide-react'
import MapRoutingView from '../components/MapRoutingView'
import { chat, translateTexts, transport } from '../services/backend'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'
import './MapPage.css'

const GEOCODING_BASE_URL = import.meta.env.VITE_GEOCODING_BASE_URL || 'https://nominatim.openstreetmap.org'
const ROUTING_BASE_URL = import.meta.env.VITE_ROUTING_BASE_URL || 'https://routing.openstreetmap.de'
const geocodeCache = new Map()
let lastGeocodeRequestAt = 0
const GEOLOCATION_OPTIONS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }

const MODE_OPTIONS = [
  { id: 'driving', label: 'Drive', Icon: Car },
  { id: 'cycling', label: 'Cycle', Icon: Bike },
  { id: 'walking', label: 'Walk', Icon: Footprints },
  { id: 'bus', label: 'Bus', Icon: Bus },
]

const ROUTING_PROFILES = {
  driving: { service: 'routed-car', profile: 'driving' },
  cycling: { service: 'routed-bike', profile: 'bike' },
  walking: { service: 'routed-foot', profile: 'foot' },
}

function getCoordinates(place) {
  const rawLatitude = place.latitude ?? place.lat
  const rawLongitude = place.longitude ?? place.lon ?? place.lng
  if (rawLatitude === '' || rawLongitude === '' || rawLatitude === null || rawLongitude === null) return null
  const latitude = Number(rawLatitude)
  const longitude = Number(rawLongitude)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null
  return { latitude, longitude }
}

async function searchOpenStreetMap(query) {
  const normalizedQuery = query.trim()
  const cacheKey = normalizedQuery.toLowerCase()
  if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey)

  const delay = Math.max(0, 1000 - (Date.now() - lastGeocodeRequestAt))
  if (delay) await new Promise((resolve) => window.setTimeout(resolve, delay))
  lastGeocodeRequestAt = Date.now()

  const searchTerm = /\b(?:visakhapatnam|vizag)\b/i.test(normalizedQuery)
    ? normalizedQuery
    : `${normalizedQuery}, Visakhapatnam, Andhra Pradesh, India`
  const params = new URLSearchParams({
    q: searchTerm,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '5',
    countrycodes: 'in',
  })
  const response = await fetch(`${GEOCODING_BASE_URL}/search?${params}`)
  if (!response.ok) throw new Error(`Place lookup returned HTTP ${response.status}.`)
  const results = await response.json()
  const places = (Array.isArray(results) ? results : []).map((item) => ({
    name: item.name || item.display_name?.split(',')[0] || 'Map result',
    label: item.display_name || '',
    latitude: Number(item.lat),
    longitude: Number(item.lon),
  })).filter((place) => getCoordinates(place))
  geocodeCache.set(cacheKey, places)
  return places
}

function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`
}

function formatDuration(seconds) {
  const minutes = Math.ceil(seconds / 60)
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} hr ${minutes % 60} min` : `${minutes} min`
}

function stepInstruction(step, destinationName) {
  const maneuver = step.maneuver || {}
  const type = String(maneuver.type || 'continue').replace(/_/g, ' ')
  const modifier = String(maneuver.modifier || '').replace(/-/g, ' ')
  const road = step.name || step.ref

  if (type === 'arrive') return `Arrive at ${destinationName}`
  if (type === 'depart') return `Head ${modifier || 'ahead'}${road ? ` on ${road}` : ''}`
  if (type === 'continue' && modifier === 'uturn') return `Make a U-turn${road ? ` onto ${road}` : ''}`
  if (type === 'continue') return `Continue${modifier ? ` ${modifier}` : ''}${road ? ` on ${road}` : ''}`
  if (type === 'new name') return `Continue straight${road ? ` onto ${road}` : ''}`
  if (type === 'roundabout' || type === 'rotary') {
    return `Enter the roundabout${modifier && modifier !== 'straight' ? ` and continue ${modifier}` : ''}`
  }
  if (type === 'exit roundabout') {
    const exit = maneuver.exit ? ` ${maneuver.exit}` : ''
    return `Take roundabout exit${exit}${road ? ` onto ${road}` : ''}`
  }
  if (type === 'roundabout turn') {
    const exit = maneuver.exit ? ` ${maneuver.exit}` : ''
    return `At the roundabout, take exit${exit}${road ? ` onto ${road}` : ''}`
  }
  if (type === 'turn' && modifier === 'straight') return `Continue straight${road ? ` onto ${road}` : ''}`
  if (type === 'turn') {
    return `Turn ${modifier || 'ahead'}${road ? ` onto ${road}` : ''}`
  }
  if (type === 'end of road') return `At the end of the road, turn ${modifier || 'ahead'}${road ? ` onto ${road}` : ''}`
  if (type === 'fork') return `Keep ${modifier || 'straight'}${road ? ` onto ${road}` : ''}`
  if (type === 'merge') return `Merge ${modifier}${road ? ` onto ${road}` : ''}`.trim()
  if (type === 'on ramp') return `Take the ramp${road ? ` onto ${road}` : ''}`
  if (type === 'off ramp') return `Take the exit${road ? ` onto ${road}` : ''}`
  return `Continue${modifier ? ` ${modifier}` : ''}${road ? ` on ${road}` : ''}`
}

function LocationStatus({ origin, originSource, locating, locationError, selectingOrigin, onLocate, onManualSelect, language }) {
  return (
    <>
      <section className="map-location-card">
        <div className={`map-location-indicator ${origin ? 'available' : ''}`} />
        <div className="map-location-copy">
          <strong>{originSource === 'manual' ? translate('Manual starting point selected', language) : translate(origin ? 'Current location detected' : 'Current Location', language)}</strong>
          <span>
            {locating
              ? translate('Requesting browser location permission…', language)
              : selectingOrigin
                ? translate('Click the map to set your starting point.', language)
                  : locationError
                    ? translate(locationError, language)
                    : translate('Used as the route starting point.', language)}
          </span>
        </div>
        <button type="button" className="map-icon-button" onClick={onLocate} aria-label={translate('Detect current location again', language)} title={translate('Detect current location again', language)}>
          <LocateFixed size={18} />
        </button>
      </section>
      {!origin && !locating && (
        <button type="button" className="map-manual-origin" onClick={onManualSelect}>
          <MapPin size={16} /> {translate('Set start point manually', language)}
        </button>
      )}
    </>
  )
}

function BusRouteDetails({ routes, language }) {
  const fields = [
    ['route', 'Route'],
    ['start', 'From'],
    ['end', 'To'],
    ['via', 'Via'],
    ['fare', 'Approx. fare'],
    ['time', 'Journey time'],
    ['frequency', 'Frequency'],
    ['first_bus', 'First bus'],
    ['last_bus', 'Last bus'],
    ['alight_at', 'Get off at'],
    ['direct_bus', 'Direct service'],
    ['last_mile_tips', 'Last-mile note'],
  ]

  return (
    <div className="map-bus-routes">
      {routes.map((item, index) => (
        <article className="map-bus-route" key={`${item.route_no || item.route || index}-${index}`}>
          <h3>{item.route_no ? `${translate('Route', language)} ${item.route_no}` : translate('Bus route details', language)}</h3>
          <dl>
            {fields.filter(([key]) => item[key] !== null && item[key] !== undefined && String(item[key]).trim())
              .map(([key, label]) => (
                <div key={key}>
                  <dt>{translate(label, language)}</dt>
                  <dd>{String(item[key])}</dd>
                </div>
              ))}
          </dl>
        </article>
      ))}
    </div>
  )
}

export default function MapPage() {
  const geolocationAvailable = typeof navigator !== 'undefined' && Boolean(navigator.geolocation)
  const { language } = useLanguage()
  const languageRef = useRef(language)
  const location = useLocation()
  const consumedNavigationKey = useRef('')
  const [query, setQuery] = useState('')
  const [destinations, setDestinations] = useState([])
  const [destination, setDestination] = useState(null)
  const [origin, setOrigin] = useState(null)
  const [originSource, setOriginSource] = useState('')
  const [selectingOrigin, setSelectingOrigin] = useState(false)
  const [mode, setMode] = useState('driving')
  const [searching, setSearching] = useState(false)
  const [resolvingDestination, setResolvingDestination] = useState(false)
  const [locating, setLocating] = useState(geolocationAvailable)
  const [routeStatus, setRouteStatus] = useState('idle')
  const [routeRetry, setRouteRetry] = useState(0)
  const [route, setRoute] = useState(null)
  const [busRoutes, setBusRoutes] = useState([])
  const [searchError, setSearchError] = useState('')
  const [searchNotice, setSearchNotice] = useState('')
  const [locationError, setLocationError] = useState(geolocationAvailable ? '' : 'This browser does not support geolocation.')
  const [routeError, setRouteError] = useState('')

  useEffect(() => {
    languageRef.current = language
  }, [language])

  const onLocationSuccess = useCallback((position) => {
    setOrigin({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    })
    setOriginSource('device')
    setSelectingOrigin(false)
    setLocationError('')
    setLocating(false)
  }, [])

  const onLocationError = useCallback((error) => {
    const messages = {
      1: 'Location permission denied. Allow location access in browser settings, then retry.',
      2: 'Your current location is unavailable. Check device location services and retry.',
      3: 'Location request timed out. Please retry.',
    }
    setLocationError(messages[error.code] || 'Could not detect your current location. Please retry.')
    setLocating(false)
  }, [])

  useEffect(() => {
    if (geolocationAvailable) {
      navigator.geolocation.getCurrentPosition(onLocationSuccess, onLocationError, GEOLOCATION_OPTIONS)
    }
  }, [geolocationAvailable, onLocationError, onLocationSuccess])

  useEffect(() => {
    const request = location.state?.navigationRequest
    const requestedName = request?.destination?.name
    if (!requestedName || consumedNavigationKey.current === location.key) return undefined

    consumedNavigationKey.current = location.key
    const requestedMode = MODE_OPTIONS.some(({ id }) => id === request.mode) ? request.mode : 'walking'
    setMode(requestedMode)
    setQuery(requestedName)
    setDestinations([])
    setDestination(null)
    setSearchError('')
    setSearchNotice('')
    setRoute(null)
    setBusRoutes([])
    setRouteError('')
    setRouteStatus('idle')

    const coordinates = getCoordinates(request.destination)
    if (coordinates) {
      setDestination({ ...request.destination, ...coordinates })
      return undefined
    }

    let active = true
    setResolvingDestination(true)
    searchOpenStreetMap(requestedName)
      .then((results) => {
        if (!active) return
        if (!results.length) throw new Error('No matching map result.')
        setDestination({ ...results[0], name: requestedName })
      })
      .catch(() => {
        if (active) setSearchError(translate('Could not locate this place.', languageRef.current))
      })
      .finally(() => {
        if (active) setResolvingDestination(false)
      })

    return () => {
      active = false
    }
  }, [location.key, location.state])

  const locate = useCallback(() => {
    if (!geolocationAvailable) {
      setLocationError('This browser does not support geolocation.')
      return
    }

    setLocating(true)
    setLocationError('')
    navigator.geolocation.getCurrentPosition(onLocationSuccess, onLocationError, GEOLOCATION_OPTIONS)
  }, [geolocationAvailable, onLocationError, onLocationSuccess])

  useEffect(() => {
    if (!destination || (mode !== 'bus' && !origin)) return undefined

    let active = true
    const controller = new AbortController()

    const loadRoute = async () => {
      if (!active) return
      setRoute(null)
      setBusRoutes([])
      setRouteError('')
      setRouteStatus('loading')
      try {
        if (mode === 'bus') {
          const response = await transport(destination.name, language)
          if (response.error) throw new Error(response.error)
          const results = Array.isArray(response.buses) ? response.buses : []
          if (!results.length) throw new Error(translate('No bus route details are available for this destination in the local dataset.', language))
          if (active) {
            setBusRoutes(results)
            setRouteStatus('ready')
          }
          return
        }

        const profile = ROUTING_PROFILES[mode]
        const coordinates = `${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`
        const params = new URLSearchParams({
          overview: 'full',
          geometries: 'geojson',
          steps: 'true',
        })
        const url = `${ROUTING_BASE_URL}/${profile.service}/route/v1/${profile.profile}/${coordinates}?${params}`
        const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
        if (!response.ok) throw new Error(`Routing service returned HTTP ${response.status}.`)
        const data = await response.json()
        const result = data.routes?.[0]
        if (data.code !== 'Ok' || !result?.geometry?.coordinates?.length) {
          throw new Error(data.message || translate('No route is available between these points.', language))
        }

        const rawSteps = (result.legs || []).flatMap((leg) => leg.steps || []).map((step, index) => ({
          id: `${step.name || step.ref || 'step'}-${index}`,
          instruction: stepInstruction(step, destination.name),
          distance: step.distance,
          duration: step.duration,
        }))
        let steps = rawSteps
        if (language !== 'English' && rawSteps.length) {
          try {
            const translated = await translateTexts(rawSteps.map((step) => step.instruction), language)
            steps = rawSteps.map((step, index) => ({
              ...step,
              instruction: translated.texts[index] || translate('Directions unavailable in selected language.', language),
            }))
          } catch {
            steps = rawSteps.map((step) => ({
              ...step,
              instruction: translate('Directions unavailable in selected language.', language),
            }))
          }
        }
        if (active) {
          setRoute({
            geometry: result.geometry,
            distance: result.distance,
            duration: result.duration,
            steps,
          })
          setRouteStatus('ready')
        }
      } catch (error) {
        if (!active || error.name === 'AbortError') return
        const message = mode === 'bus'
          ? error.code === 'ECONNABORTED'
            ? translate('Bus details request timed out. Please retry.', language)
            : error.code === 'ERR_NETWORK'
              ? translate('I could not connect to the backend.', language)
              : error.message === translate('No bus route details are available for this destination in the local dataset.', language)
                ? error.message
                : translate('Could not load bus details. Please retry.', language)
          : error instanceof TypeError
            ? translate('Could not reach the routing service. Check your network connection and try again.', language)
            : translate('The route could not be calculated. Please try again.', language)
        setRouteError(message)
        setRouteStatus('error')
      }
    }

    Promise.resolve().then(loadRoute)
    return () => {
      active = false
      controller.abort()
    }
  }, [destination, language, mode, origin, routeRetry])

  const searchDestinations = async (event) => {
    event.preventDefault()
    const term = query.trim()
    if (!term || searching || resolvingDestination) return

    setSearching(true)
    setSearchError('')
    setSearchNotice('')
    setDestinations([])
    setDestination(null)
    setRoute(null)
    setBusRoutes([])
    setRouteError('')
    setRouteStatus('idle')

    let backendError = ''
    try {
      const response = await chat(term, language, term)
      if (response.success === false) throw new Error(response.error || 'Backend place search failed.')
      const results = (Array.isArray(response.recommendations) ? response.recommendations : [])
        .filter((place) => place.name)
      if (results.length) {
        setDestinations(results.slice(0, 8))
        setSearching(false)
        return
      }
    } catch {
      backendError = translate('Backend place search failed.', language)
    }

    try {
      const results = await searchOpenStreetMap(term)
      if (!results.length) throw new Error(translate('No map locations were found for this search.', language))
      setDestinations(results)
      if (backendError) setSearchNotice(translate('Backend search unavailable; showing OpenStreetMap results instead.', language))
    } catch (error) {
      const lookupError = error instanceof TypeError
        ? translate('Could not reach OpenStreetMap search. Check your network connection and try again.', language)
        : error.message === translate('No map locations were found for this search.', language)
          ? error.message
          : translate('Place lookup failed.', language)
      setSearchError(backendError ? translate('Backend search and place lookup failed.', language) : lookupError)
    } finally {
      setSearching(false)
    }
  }

  const chooseDestination = async (place) => {
    if (resolvingDestination || searching) return
    setSearchError('')
    setSearchNotice('')
    const point = getCoordinates(place)
    if (point) {
      setRoute(null)
      setBusRoutes([])
      setRouteError('')
      setRouteStatus(origin || mode === 'bus' ? 'loading' : 'idle')
      setDestination({
        name: place.name || place.display_name || 'Selected destination',
        label: place.label || place.description || '',
        ...point,
      })
      setDestinations([])
      return
    }

    setResolvingDestination(true)
    try {
      const results = await searchOpenStreetMap(place.name)
      if (!results.length) throw new Error(translate('OpenStreetMap could not locate this place.', language))
      setRoute(null)
      setBusRoutes([])
      setRouteError('')
      setRouteStatus(origin || mode === 'bus' ? 'loading' : 'idle')
      setDestination({ ...results[0], name: place.name })
      setDestinations([])
    } catch (error) {
      setSearchError(error instanceof TypeError
        ? translate('Could not reach OpenStreetMap search. Check your network connection and try again.', language)
        : translate('Could not locate this place.', language))
    } finally {
      setResolvingDestination(false)
    }
  }

  const chooseMapPoint = (point, asOrigin = false) => {
    if (asOrigin || selectingOrigin) {
      setOrigin({ latitude: point.latitude, longitude: point.longitude })
      setOriginSource('manual')
      setSelectingOrigin(false)
      setLocationError('')
      setRoute(null)
      setBusRoutes([])
      setRouteError('')
      setRouteStatus(destination || mode === 'bus' ? 'loading' : 'idle')
      setDestinations([])
      return
    }
    setRoute(null)
    setBusRoutes([])
    setRouteError('')
    setRouteStatus(origin || mode === 'bus' ? 'loading' : 'idle')
    setDestination(point)
    setDestinations([])
    setSearchError('')
    setSearchNotice('')
  }

  const clearDestination = () => {
    setDestination(null)
    setRoute(null)
    setBusRoutes([])
    setRouteError('')
    setRouteStatus('idle')
  }

  const chooseMode = (nextMode) => {
    setRoute(null)
    setBusRoutes([])
    setRouteError('')
    setRouteStatus(destination && (origin || nextMode === 'bus') ? 'loading' : 'idle')
    setMode(nextMode)
  }

  const selectManualOrigin = () => {
    setSelectingOrigin(true)
    setSearchError('')
  }

  const retryRoute = () => {
    setRoute(null)
    setRouteError('')
    setRouteStatus('loading')
    setRouteRetry((attempt) => attempt + 1)
  }

  const routeSteps = route?.steps || []

  return (
    <main className="page map-page map-navigation-page">
      <div className="map-page-heading">
        <div>
          <span>{translate('OpenStreetMap', language)}</span>
          <h1>{translate('Navigate Vizag', language)}</h1>
          <p>{translate('Find a destination and get a real route from your current location.', language)}</p>
        </div>
      </div>

      <div className="map-navigation-layout">
        <aside className="map-route-panel">
          <LocationStatus
            origin={origin}
            originSource={originSource}
            locating={locating}
            locationError={locationError}
            selectingOrigin={selectingOrigin}
            onLocate={locate}
            onManualSelect={selectManualOrigin}
            language={language}
          />

          <section className="map-destination-section">
            <h2><MapPin size={18} /> {translate('Destination', language)}</h2>
            <form className="map-search" onSubmit={searchDestinations}>
              <Search size={18} aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={translate('Search a place in Vizag', language)}
                aria-label={translate('Search a place in Vizag', language)}
              />
              <button type="submit" disabled={!query.trim() || searching || resolvingDestination} aria-label={translate('Search places', language)}>
                {searching ? <LoaderCircle size={18} className="map-spinner" /> : translate('Search', language)}
              </button>
            </form>
            {searchError && <p className="map-error" role="alert">{searchError}</p>}
            {searchNotice && <p className="map-notice">{searchNotice}</p>}
            {resolvingDestination && <p className="map-loading"><LoaderCircle size={16} className="map-spinner" /> {translate('Locating selected place…', language)}</p>}
            {destinations.length > 0 && (
              <div className="map-destination-results" aria-label="Destination search results">
                {destinations.map((place, index) => (
                  <button
                    type="button"
                    key={`${place.name}-${index}`}
                    onClick={() => chooseDestination(place)}
                    disabled={resolvingDestination}
                  >
                    <MapPin size={16} />
                    <span><strong>{place.name}</strong><small>{place.label || place.description || translate('Select to calculate a route', language)}</small></span>
                  </button>
                ))}
              </div>
            )}
            {destination && (
              <div className="map-selected-destination">
                <div>
                  <strong>{destination.name}</strong>
                  {destination.label && <small>{destination.label}</small>}
                </div>
                <button type="button" onClick={clearDestination} aria-label={translate('Clear destination', language)}><X size={17} /></button>
              </div>
            )}
            <p className="map-click-hint">{translate('You can also click the map to set a destination.', language)}</p>
          </section>

          <section className="map-mode-section">
            <h2><Navigation size={18} /> {translate('Travel mode', language)}</h2>
            <div className="map-mode-options" role="group" aria-label={translate('Choose a travel mode', language)}>
              {MODE_OPTIONS.map(({ id, label, Icon }) => (
                <button
                  type="button"
                  key={id}
                  className={mode === id ? 'active' : ''}
                  aria-pressed={mode === id}
                  onClick={() => chooseMode(id)}
                >
                  <Icon size={17} /> {translate(label, language)}
                </button>
              ))}
            </div>
          </section>

          {routeStatus === 'loading' && <p className="map-loading" role="status"><LoaderCircle size={17} className="map-spinner" /> {translate('Calculating route…', language)}</p>}
          {routeError && (
            <div className="map-route-error" role="alert">
              <p className="map-error">{routeError}</p>
              <button type="button" className="map-route-retry" onClick={retryRoute}>{translate('Retry', language)}</button>
            </div>
          )}

          {route && routeStatus === 'ready' && (
            <section className="map-route-details">
              <div className="map-route-summary">
                <span><strong>{formatDistance(route.distance)}</strong><small>{translate('Distance', language)}</small></span>
                <span><strong>{formatDuration(route.duration)}</strong><small>{translate('Estimated time', language)}</small></span>
              </div>
              <h2>{translate('Turn-by-turn directions', language)}</h2>
              <ol className="map-route-steps">
                {routeSteps.map((step, index) => (
                  <li key={step.id}>
                    <span className="map-step-number">{index + 1}</span>
                    <div><strong>{step.instruction}</strong><small>{formatDistance(step.distance)} · {formatDuration(step.duration)}</small></div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {mode === 'bus' && routeStatus === 'ready' && busRoutes.length > 0 && (
            <section className="map-route-details">
              <h2>{translate('Bus route details', language)}</h2>
              <p className="map-transit-limit">{translate('These saved backend records are not directions matched to your GPS starting point. They include route text, stops, fare, and timetable estimates, but no stop coordinates or live service data, so a transit line cannot be plotted.', language)}</p>
              <BusRouteDetails routes={busRoutes} language={language} />
            </section>
          )}

          <div className="map-provider-notice">
          {translate('Route calculation sends your current coordinates and selected destination to the OpenStreetMap routing service.', language)}
          {' '}{translate('Place search is user-triggered (not autocomplete) and limited to one lookup per second.', language)}
          {' '}<a href="https://operations.osmfoundation.org/policies/nominatim/" target="_blank" rel="noreferrer">{translate('Search policy', language)}</a>
          </div>
        </aside>

        <section className="map-canvas-panel" aria-label={translate('Interactive route map', language)}>
          <MapRoutingView
            origin={origin}
            destination={destination}
            route={routeStatus === 'ready' && mode !== 'bus' ? route : null}
            onSelectMapPoint={chooseMapPoint}
            selectingOrigin={selectingOrigin}
            originLabel={originSource === 'manual' ? translate('Manually selected starting point', language) : translate('Your current location', language)}
            language={language}
          />
          <div className="map-layer-caption">
            {routeStatus === 'ready' && mode !== 'bus'
              ? <><span className="map-route-key" /> {translate('Real route from OpenStreetMap routing', language)}</>
              : mode === 'bus' && routeStatus === 'ready'
                ? translate('Bus geometry is not available in the backend data', language)
                : routeStatus === 'error'
                  ? translate('Route unavailable', language)
                  : !origin
                    ? selectingOrigin
                      ? translate('Click the map to set your starting point.', language)
                      : translate('Allow location access to calculate a route', language)
                    : !destination
                      ? translate('Click the map to choose a destination', language)
                      : translate('Calculating route…', language)}
          </div>
        </section>
      </div>
    </main>
  )
}
