import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Send, Mic, MicOff, Volume2, Bot, Menu, Globe2, Search, Waves, Utensils, Coffee, Landmark, Building2, Trees, Clapperboard, GlassWater, Hospital, Bus, LocateFixed, CloudLightning, Moon, Sun, Cloud, CloudRain, ChevronDown, MessageSquare, UserRound, LogOut, Plus, X, History, Droplets, Wind, RefreshCw } from 'lucide-react'
import './Chatbot.css'
import { chat, getWeather, saveHistory } from '../services/backend'
import { useAuth, useLanguage } from '../context/AppContexts'
import PlaceResultCard from '../components/PlaceResultCard'
import { LANGUAGES, translate } from '../i18n'

const speechLocales = { English: 'en-IN', Telugu: 'te-IN', Hindi: 'hi-IN', Tamil: 'ta-IN', Kannada: 'kn-IN', Odia: 'or-IN' }
const dateLocales = { English: 'en-IN', Telugu: 'te-IN', Hindi: 'hi-IN', Tamil: 'ta-IN', Kannada: 'kn-IN', Odia: 'or-IN' }
const categories = [
  ['Beaches', Waves], ['Restaurants', Utensils], ['Cafes', Coffee],
  ['Temples', Landmark], ['Museums', Building2], ['Parks', Trees],
  ['Theatres', Clapperboard], ['Nightlife', GlassWater], ['Hospitals', Hospital],
  ['Transport', Bus],
]

function weatherCondition(code) {
  if (code === 0) return 'Clear'
  if (code === 1) return 'Mainly clear'
  if (code === 2) return 'Partly cloudy'
  if (code === 3) return 'Cloudy'
  if (code === 45 || code === 48) return 'Fog'
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle'
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow'
  if ([95, 96, 99].includes(code)) return 'Thunderstorm'
  return 'Not Available'
}

function weatherIcon(code, isDay) {
  if (code === 0 && isDay === 0) return Moon
  if (code === 0 || code === 1) return Sun
  if (code === 2 || code === 3 || code === 45 || code === 48) return Cloud
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return CloudRain
  if ([71, 73, 75, 77, 85, 86].includes(code)) return Cloud
  if ([95, 96, 99].includes(code)) return CloudLightning
  return CloudLightning
}

function formattedWeatherValue(value, unit, digits = 0) {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${value.toFixed(digits)}${unit}`
    : null
}

function updatedTime(value, language) {
  if (!value) return null
  const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}:00+05:30`
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(dateLocales[language] || 'en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(date)
}

export default function Chatbot() {
  const [params] = useSearchParams()
  const { language, setLanguage } = useLanguage()
  const [messages, setMessages] = useState(() => [{ role: 'assistant', content: translate('Namaste, Explorer!', language) }])
  const [input, setInput] = useState(params.get('q') || '')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState('Beaches')
  const [profileOpen, setProfileOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('vizag-theme') || 'Dark')
  const [themeMenuOpen, setThemeMenuOpen] = useState(false)
  const [helpDeskOpen, setHelpDeskOpen] = useState(false)
  const [helpDeskInput, setHelpDeskInput] = useState('')
  const [helpDeskMessages, setHelpDeskMessages] = useState([])
  const [helpDeskLoading, setHelpDeskLoading] = useState(false)
  const [locationStatus, setLocationStatus] = useState('')
  const [weatherCoordinates, setWeatherCoordinates] = useState(null)
  const [weather, setWeather] = useState({ data: null, loading: true, error: '' })
  const messagesRef = useRef(null)
  const { user, logout } = useAuth()

  useEffect(() => {
    const container = messagesRef.current
    if (!container) return

    const latestMessage = messages[messages.length - 1]
    if (latestMessage?.cards?.length) {
      const rows = container.querySelectorAll('.message-row')
      const latestRow = rows[rows.length - 1]
      if (latestRow) {
        container.scrollTo({ top: latestRow.offsetTop, behavior: 'smooth' })
        return
      }
    }

    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    localStorage.setItem('vizag-theme', theme)
  }, [theme])

  useEffect(() => {
    setMessages((current) => current.length === 1 && current[0].role === 'assistant'
      ? [{ role: 'assistant', content: translate('Namaste, Explorer!', language) }]
      : current)
  }, [language])

  useEffect(() => {
    let active = true
    const loadWeather = async () => {
      setWeather((current) => ({ ...current, loading: true, error: '' }))
      try {
        const data = await getWeather(language, weatherCoordinates)
        if (active) setWeather({ data, loading: false, error: '' })
      } catch {
        if (active) setWeather((current) => ({
          ...current,
          loading: false,
          error: translate('Weather service is unavailable. Please try again later.', language),
        }))
      }
    }

    loadWeather()
    const interval = window.setInterval(loadWeather, 15 * 60 * 1000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [language, weatherCoordinates])

  const persist = async (next) => {
    if (user) {
      try {
        await saveHistory(user.username, next)
      } catch (error) {
        setMessages((current) => [...current, {
          role: 'assistant',
          content: `${translate('Your response arrived, but chat history could not be saved:', language)} ${error.message}`,
          error: true,
        }])
      }
    }
  }

  const send = async (text) => {
    const query = (text ?? input).trim()
    if (!query || loading) return
    const next = [...messages, { role: 'user', content: query }]
    setMessages(next); setInput(''); setLoading(true)
    try {
      const data = await chat(query, language, query)
      const cards = (data.recommendations || []).filter((item) => item.name)
      const plain = (data.recommendations || []).filter((item) => item.message)
      const assistantMessages = [
        ...plain.map((item) => ({ role: 'assistant', content: item.message })),
        ...(cards.length ? [{ role: 'assistant', content: translate('Here are places returned by the backend.', language), cards }] : []),
      ]
      if (!assistantMessages.length) assistantMessages.push({ role: 'assistant', content: translate('The backend did not return any recommendations for this query.', language) })
      const complete = [...next, ...assistantMessages]
      setMessages(complete); persist(complete)
    } catch {
      setMessages([...next, { role: 'assistant', content: translate('I could not connect to the backend.', language), error: true }])
    } finally { setLoading(false) }
  }

  const startVoice = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) { alert(translate('Speech recognition is not supported by this browser.', language)) ; return }
    const recognition = new Recognition()
    recognition.lang = speechLocales[language] || 'en-IN'
    recognition.interimResults = false
    recognition.onstart = () => setListening(true)
    recognition.onend = () => setListening(false)
    recognition.onresult = (event) => setInput(event.results[0][0].transcript)
    recognition.onerror = () => setListening(false)
    recognition.start()
  }

  const speak = (text) => {
    if (!('speechSynthesis' in window)) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = speechLocales[language] || 'en-IN'
    speechSynthesis.cancel(); speechSynthesis.speak(utterance)
  }

  const clear = () => {
    const reset = [{ role: 'assistant', content: translate('Namaste! I’m your Vizag travel assistant. What would you like to explore?', language) }]
    setMessages(reset)
    persist(reset)
    setSidebarOpen(false)
  }

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus(translate('Location is not available in this browser.', language))
      return
    }
    setLocationStatus(translate('Requesting location permission…', language))
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setWeatherCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationStatus(translate('Location permission granted. Weather will use your current location.', language))
      },
      (error) => setLocationStatus(translate(error.code === 1 ? 'Location permission was denied.' : 'Could not detect your location. Check browser location settings.', language)),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const sendHelpDeskMessage = async (event) => {
    event.preventDefault()
    const query = helpDeskInput.trim()
    if (!query || helpDeskLoading) return
    setHelpDeskInput('')
    setHelpDeskLoading(true)
    try {
      const data = await chat(query, language, query)
      setHelpDeskMessages((current) => [...current, {
        query,
        recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
      }])
    } catch (error) {
      setHelpDeskMessages((current) => [...current, {
        query,
        recommendations: [],
        error: translate('Could not reach the backend.', language),
      }])
    } finally {
      setHelpDeskLoading(false)
    }
  }

  const welcomeScreen = messages.length === 1 && messages[0].role === 'assistant'

  return (
    <main className={`chat-page${theme === 'Light' ? ' theme-light' : ''}${sidebarOpen ? ' drawer-open' : ''}${welcomeScreen ? ' welcome-screen' : ''}`}>
      {sidebarOpen && <button className="chat-backdrop" aria-label={translate('Close menu', language)} onClick={() => setSidebarOpen(false)} />}
      <aside className={sidebarOpen ? 'chat-sidebar open' : 'chat-sidebar'}>
        <button className="sidebar-profile" type="button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}>
          <span className="sidebar-avatar"><UserRound size={34} /></span>
          <span className="sidebar-profile-copy"><b>{translate('Vizag AI Travel Assistant', language)}</b><small>{translate('Online • Knows all of Vizag', language)}</small></span>
        </button>
        {profileOpen && <div className="sidebar-account-menu">
          {user
            ? <><div><small>{translate('Logged in as', language)}</small><b>{user.username}</b></div><button type="button" onClick={logout}><LogOut size={18} /> {translate('Logout', language)}</button></>
            : <><Link to="/login" onClick={() => setSidebarOpen(false)}>{translate('Login', language)}</Link><Link to="/register" onClick={() => setSidebarOpen(false)}>{translate('Register', language)}</Link></>}
        </div>}
        <label className="sidebar-search"><Search size={18} /><input placeholder={translate('Search places...', language)} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send(e.currentTarget.value); e.currentTarget.value = '' } }} /></label>
        <div className="sidebar-explore"><span>{translate('EXPLORE', language)}</span>{categories.map(([name, Icon]) => (
          <button key={name} className={name === activeCategory ? 'active' : ''} onClick={() => { setActiveCategory(name); send(`${name} in Vizag`); setSidebarOpen(false) }}><Icon size={20} /><b>{translate(name, language)}</b></button>
        ))}</div>
        <button className="new-chat" onClick={clear}><Plus size={20} /> {translate('New Conversation', language)}</button>
      </aside>
      <section className="chat-panel">
        <div className="chat-header">
          <button className="chat-menu" aria-label={translate('Open menu', language)} onClick={() => setSidebarOpen(true)}><Menu /></button>
          <h1>{translate('Vizag AI Travel Assistant', language)}</h1>
          <button className="chat-help-button" aria-label={translate('Open Help Desk', language)} title={translate('Open Help Desk', language)} onClick={() => setHelpDeskOpen(true)}><MessageSquare /></button>
        </div>
        <div className="chat-toolbar">
          {(() => {
            const condition = weather.data ? weatherCondition(weather.data.condition_code) : 'Not Available'
            const WeatherIcon = weather.data ? weatherIcon(weather.data.condition_code, weather.data.is_day) : CloudLightning
            const unavailable = translate('Not Available', language)
            const temperature = formattedWeatherValue(weather.data?.temperature_c, '°C', 1) || unavailable
            const feelsLike = formattedWeatherValue(weather.data?.feels_like_c, '°C', 1) || unavailable
            const humidity = formattedWeatherValue(weather.data?.humidity_percent, '%') || unavailable
            const windSpeed = formattedWeatherValue(weather.data?.wind_speed_kmh, ' km/h', 1) || unavailable
            const lastUpdated = updatedTime(weather.data?.updated_at, language)
            return <div className="weather-card" aria-label={translate('Live weather', language)} aria-busy={weather.loading}>
              <span className="weather-icon">{weather.loading && !weather.data
                ? <RefreshCw size={24} className="weather-spinner" />
                : <WeatherIcon size={27} />}</span>
              <div className="weather-condition">
                <b>{temperature}</b>
                <span>{weather.loading && !weather.data ? translate('Loading weather…', language) : translate(condition, language)}</span>
                <small>{translate(weather.data?.location || 'Visakhapatnam', language)}</small>
              </div>
              <div className="weather-stat"><b>{feelsLike}</b><span>{translate('Feels like', language)}</span></div>
              <div className="weather-stat"><b><Droplets size={14} /> {humidity}</b><span>{translate('Humidity', language)}</span></div>
              <div className="weather-stat"><b><Wind size={14} /> {windSpeed}</b><span>{translate('Wind speed', language)}</span></div>
              <div className="weather-updated">
                <span>{translate('Updated', language)}</span>
                <b>{lastUpdated || unavailable}</b>
                <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
                {weather.error && <small role="status">{weather.error}</small>}
              </div>
              <button type="button" className="weather-location-button" onClick={requestLocation} aria-label={translate('Use my location', language)} title={translate('Use my location', language)}>
                <LocateFixed size={17} />
              </button>
            </div>
          })()}
          <div className="chat-toolbar-actions">
            <div className="theme-selector">
              <button type="button" className="theme-trigger" onClick={() => setThemeMenuOpen(!themeMenuOpen)} aria-expanded={themeMenuOpen}>
                {theme === 'Dark' ? <Moon size={20} /> : <Sun size={20} />} {translate(theme, language)} <ChevronDown size={18} />
              </button>
              {themeMenuOpen && <div className="theme-menu">
                {['Dark', 'Light'].map((value) => <button key={value} type="button" onClick={() => { setTheme(value); setThemeMenuOpen(false) }}>
                  {value === 'Dark' ? <Moon size={18} /> : <Sun size={18} />} {translate(value, language)}
                </button>)}
              </div>}
            </div>
            <label className="header-language"><Globe2 /><select aria-label={translate('Language', language)} value={language} onChange={(event) => setLanguage(event.target.value)}>{LANGUAGES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select></label>
            <Link className="toolbar-icon-button" to={user ? '/history' : '/login'} aria-label={translate('Chat history', language)} title={translate('Chat history', language)}><History /></Link>
            <button className="toolbar-icon-button" aria-label={translate('Voice input', language)} title={translate('Voice input', language)} onClick={startVoice}>{listening ? <MicOff /> : <Mic />}</button>
          </div>
        </div>
        <div className="chat-messages" ref={messagesRef}>
          {messages.map((message, index) => (
            <div className={`message-row ${message.role}`} key={index}>
              {message.role === 'assistant' && <span className={welcomeScreen && index === 0 ? 'avatar welcome-avatar' : 'avatar'}>{welcomeScreen && index === 0 ? 'AI' : <Bot />}</span>}
              <div className={message.error ? 'message-bubble error' : 'message-bubble'}>
                {message.content && <p>{message.content}</p>}
                {welcomeScreen && index === 0 && <p className="welcome-caption">{translate('I know every beach, restaurant, temple, route and hidden gem in Visakhapatnam. What would you like to discover?', language)}</p>}
                {message.cards && <div className="chat-place-list">{message.cards.map((card, i) => (
                  <PlaceResultCard key={`${card.name}-${i}`} place={card} onSpeak={speak} />
                ))}</div>}
                {message.role === 'assistant' && <button className="speak-button" aria-label={translate('Speak response', language)} onClick={() => speak(message.content)}><Volume2 size={14} /></button>}
              </div>
            </div>
          ))}
          {loading && <div className="message-row assistant"><span className="avatar"><Bot /></span><div className="typing"><i /><i /><i /></div></div>}
        </div>
        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send() }}>
          <button type="button" className="current-location" onClick={requestLocation}><LocateFixed size={18} /> Current Location</button>
          <button type="button" className={listening ? 'mic listening' : 'mic'} onClick={startVoice} aria-label={translate('Voice input', language)}>{listening ? <MicOff /> : <Mic />}</button>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={translate('Ask anything about Visakhapatnam...', language)} />
          <button type="submit" className="send" disabled={!input.trim() || loading}><Send size={18} /></button>
        </form>
        {locationStatus && <div className="location-status" role="status">{locationStatus}<button type="button" aria-label={translate('Dismiss location message', language)} onClick={() => setLocationStatus('')}><X size={15} /></button></div>}
      </section>
      {helpDeskOpen && <div className="helpdesk-overlay">
        <button className="helpdesk-backdrop" type="button" aria-label={translate('Close Help Desk', language)} onClick={() => setHelpDeskOpen(false)} />
        <section className="helpdesk-dialog" role="dialog" aria-modal="true" aria-labelledby="main-helpdesk-title">
          <header className="helpdesk-header">
            <h2 id="main-helpdesk-title">{translate('Vizag Help Desk', language)}</h2>
            <button type="button" aria-label={translate('Close Help Desk', language)} onClick={() => setHelpDeskOpen(false)}><X size={25} /></button>
          </header>
          <div className="helpdesk-content">
            <div className="helpdesk-prompt"><p>{translate('Hi! I am Vizag Help Desk. Select Current Location to allow GPS, then ask about buses, walking, transport, places, or reviews.', language)}</p></div>
            {helpDeskMessages.map((message, index) => <div className="helpdesk-followup" key={`${message.query}-${index}`}>
              <div className="helpdesk-prompt"><p>{message.query}</p></div>
              <section className="helpdesk-answer">
                {message.error
                  ? <p className="place-action-error">{message.error}</p>
                  : message.recommendations.map((item, itemIndex) => item.message
                    ? <p key={itemIndex}>{item.message}</p>
                    : item.name
                      ? <article className="helpdesk-followup-place" key={itemIndex}>
                        <b>{item.name}</b>
                        {item.description && <p>{String(item.description).replace(/<br\s*\/?>/gi, ' ')}</p>}
                        {item.rating && item.rating !== 'N/A' && <span>★ {item.rating}</span>}
                      </article>
                      : null)}
                {!message.error && !message.recommendations.length && <p className="place-action-empty">{translate('The backend returned no additional information.', language)}</p>}
              </section>
            </div>)}
            {helpDeskLoading && <p className="place-action-loading"><span className="chat-loading-spinner" /> {translate('Loading from backend…', language)}</p>}
          </div>
          <form className="helpdesk-input" onSubmit={sendHelpDeskMessage}>
            <input value={helpDeskInput} onChange={(event) => setHelpDeskInput(event.target.value)} placeholder={translate('Ask about place...', language)} aria-label={translate('Ask the Help Desk', language)} />
            <button type="submit" disabled={!helpDeskInput.trim() || helpDeskLoading}>{helpDeskLoading ? translate('Sending…', language) : translate('Send', language)}</button>
          </form>
        </section>
      </div>}
    </main>
  )
}
