import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Compass, Eye, EyeOff } from 'lucide-react'
import { login, register, translateText } from '../services/backend'
import { useAuth, useLanguage } from '../context/AppContexts'
import { translate } from '../i18n'

async function localizeError(error, language) {
  const message = error.response?.data?.detail || error.message || 'Could not connect to the backend.'
  if (language === 'English') return message
  try {
    return (await translateText(message, language)).text
  } catch {
    return translate('Could not connect to the backend.', language)
  }
}

export function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [show, setShow] = useState(false); const [error, setError] = useState('')
  const { loginUser } = useAuth(); const { language } = useLanguage(); const navigate = useNavigate()
  const submit = async (e) => {
    e.preventDefault(); setError('')
    try { const data = await login(form.username, form.password); if (data.success) { loginUser(data.username); navigate('/profile') } }
    catch (e) { setError(await localizeError(e, language)) }
  }
  return <AuthLayout title="Welcome back" subtitle="Log in to save your chat and reviews"><form className="auth-form" onSubmit={submit}>
    <label>{translate('Username', language)}<input value={form.username} onChange={(e) => setForm({...form, username:e.target.value})} required /></label>
    <label>{translate('Password', language)}<div className="password-input"><input type={show?'text':'password'} value={form.password} onChange={(e) => setForm({...form,password:e.target.value})} required /><button type="button" onClick={() => setShow(!show)} aria-label={translate(show ? 'Hide password' : 'Show password', language)}>{show?<EyeOff/>:<Eye/>}</button></div></label>
    {error && <div className="form-error">{error}</div>}<button className="auth-submit" type="submit">{translate('Login', language)}</button>
  </form><p className="auth-switch">{translate('New here?', language)} <Link to="/register">{translate('Create account', language)}</Link></p></AuthLayout>
}

export function Register() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [show, setShow] = useState(false); const [error, setError] = useState(''); const [success, setSuccess] = useState('')
  const { language } = useLanguage(); const navigate = useNavigate()
  const submit = async (e) => {
    e.preventDefault(); setError(''); setSuccess('')
    try { const data = await register(form.username, form.password); setSuccess(data.message); setTimeout(() => navigate('/login'), 900) }
    catch (e) { setError(await localizeError(e, language)) }
  }
  return <AuthLayout title="Create your account" subtitle="Use the backend registration requirements"><form className="auth-form" onSubmit={submit}>
    <label>{translate('Username', language)}<input value={form.username} onChange={(e) => setForm({...form, username:e.target.value})} placeholder={translate('Start with a letter', language)} required /></label>
    <label>{translate('Password', language)}<div className="password-input"><input type={show?'text':'password'} value={form.password} onChange={(e) => setForm({...form,password:e.target.value})} required /><button type="button" onClick={() => setShow(!show)} aria-label={translate(show ? 'Hide password' : 'Show password', language)}>{show?<EyeOff/>:<Eye/>}</button></div></label>
    <small>{translate('At least 8 characters with uppercase, lowercase, number and special character.', language)}</small>
    {error && <div className="form-error">{error}</div>}{success && <div className="form-success">{success}</div>}<button className="auth-submit" type="submit">{translate('Create account', language)}</button>
  </form><p className="auth-switch">{translate('Already registered?', language)} <Link to="/login">{translate('Login', language)}</Link></p></AuthLayout>
}

function AuthLayout({ title, subtitle, children }) {
  const { language } = useLanguage()
  return <main className="auth-page"><div className="auth-brand"><Compass /><span>Vizag Explorer</span></div><section className="auth-card"><h1>{translate(title, language)}</h1><p>{translate(subtitle, language)}</p>{children}</section></main>
}
