import { Routes, Route, useLocation } from 'react-router-dom'
import './App.css'
import './AppViewport.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Explore from './pages/Explore'
import Chatbot from './pages/Chatbot'
import PlaceDetails from './pages/PlaceDetails'
import Budget from './pages/Budget'
import Nearby from './pages/Nearby'
import MapPage from './pages/MapPage'
import { Login, Register } from './pages/Auth'
import { Profile, ChatHistory } from './pages/ProfileHistory'
import Reviews from './pages/Reviews'
import NotFound from './pages/NotFound'

export default function App() {
  const { pathname } = useLocation()
  const chatMode = pathname === '/' || pathname === '/chat'
  return (
    <div className={chatMode ? 'app-shell app-shell-chat' : 'app-shell app-shell-site'}>
      {!chatMode && <Navbar />}
      <div className={chatMode ? 'app-content app-content-chat' : 'app-content app-content-site'}>
        <Routes>
          <Route path="/" element={<Chatbot />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/chat" element={<Chatbot />} />
          <Route path="/place/:name" element={<PlaceDetails />} />
          <Route path="/budget" element={<Budget />} />
          <Route path="/nearby" element={<Nearby />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<ChatHistory />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      {!chatMode && pathname !== '/map' && <Footer />}
    </div>
  )
}
