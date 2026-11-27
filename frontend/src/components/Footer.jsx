import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

export default function Footer() {
  const { language } = useLanguage()
  return (
    <footer className="footer">
      <div className="footer-brand">
        <span className="brand-mark"><Compass size={20} /></span>
        <b>Vizag Explorer</b>
        <p>{translate('Your AI-powered guide to Visakhapatnam.', language)}</p>
      </div>
      <div><b>{translate('Discover', language)}</b><Link to="/explore">{translate('Explore places', language)}</Link><Link to="/budget">{translate('Budget trips', language)}</Link><Link to="/nearby">{translate('Nearby', language)}</Link></div>
      <div><b>{translate('Tools', language)}</b><Link to="/chat">{translate('AI Assistant', language)}</Link><Link to="/map">{translate('Open map', language)}</Link><Link to="/history">{translate('Chat history', language)}</Link></div>
      <div><b>{translate('Account', language)}</b><Link to="/login">{translate('Login', language)}</Link><Link to="/register">{translate('Register', language)}</Link><Link to="/reviews">{translate('Reviews', language)}</Link></div>
    </footer>
  )
}
