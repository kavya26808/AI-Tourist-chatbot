import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, LogOut, MessageSquare } from 'lucide-react'
import { useAuth, useLanguage } from '../context/AppContexts'
import { getHistory } from '../services/backend'
import { translate } from '../i18n'

export function Profile() {
  const { user, logout } = useAuth(); const navigate = useNavigate()
  const { language } = useLanguage()
  if (!user) return <main className="page empty-state">{translate('Please', language)} <Link to="/login">{translate('Login', language)}</Link> {translate('to view your profile.', language)}</main>
  return <main className="page profile-page"><section className="profile-card"><span><UserRound /></span><h1>{user.username}</h1><p>{translate('Vizag Explorer traveler', language)}</p><div><Link to="/history"><MessageSquare /> {translate('Chat history', language)}</Link><button onClick={() => {logout(); navigate('/')}}><LogOut /> {translate('Logout', language)}</button></div></section></main>
}

export function ChatHistory() {
  const { user } = useAuth(); const { language } = useLanguage(); const [history, setHistory] = useState([]); const [error, setError] = useState('')
  useEffect(() => { if (user) getHistory(user.username, language).then((d) => setHistory(d.history || [])).catch(() => setError(translate('Could not connect to the backend.', language))) }, [user, language])
  if (!user) return <main className="page empty-state">{translate('Login to access saved chat history.', language)}</main>
  return <main className="page history-page"><div className="page-heading"><span>{translate('Saved for', language)} {user.username}</span><h1>{translate('Chat history', language)}</h1></div>{error ? <div className="error-state">{error}</div> :
    history.length ? <div className="history-list">{history.filter((m) => m.role && m.content).map((m,i) => <article key={i}><b>{m.role === 'user' ? 'You' : 'Vizag AI'}</b><p>{m.content}</p></article>)}</div> :
    <div className="empty-state">{translate('No chat history saved yet.', language)}</div>}</main>
}
