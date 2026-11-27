import { Link } from 'react-router-dom'
import { useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'
export default function NotFound() { const { language } = useLanguage(); return <main className="page empty-state"><h1>{translate('Page not found', language)}</h1><Link to="/">{translate('Return home', language)}</Link></main> }
