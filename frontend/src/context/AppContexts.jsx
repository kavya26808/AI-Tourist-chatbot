import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { LANGUAGES } from '../i18n'

const LanguageContext = createContext(null)
const AuthContext = createContext(null)
const languageValues = new Set(LANGUAGES.map(({ value }) => value))

function storedLanguage() {
  const saved = localStorage.getItem('vizag-language')
  return languageValues.has(saved) ? saved : 'English'
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(storedLanguage)
  const setLanguage = (nextLanguage) => {
    if (languageValues.has(nextLanguage)) setLanguageState(nextLanguage)
  }

  useEffect(() => {
    localStorage.setItem('vizag-language', language)
  }, [language])

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vizag-user')
    return saved ? JSON.parse(saved) : null
  })
  const value = useMemo(() => ({
    user,
    loginUser: (username) => {
      const next = { username }
      localStorage.setItem('vizag-user', JSON.stringify(next))
      setUser(next)
    },
    logout: () => {
      localStorage.removeItem('vizag-user')
      setUser(null)
    },
  }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useLanguage = () => useContext(LanguageContext)
export const useAuth = () => useContext(AuthContext)
