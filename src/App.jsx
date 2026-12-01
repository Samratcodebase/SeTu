import { useEffect, useState } from 'react'
import { clearAuth, getStoredUser, health } from './api'
import AppHeader from './components/layout/AppHeader'
import AuthModal from './components/auth/AuthModal'
import Home from './pages/Home'
import Schemes, { SchemeDetail } from './pages/Schemes'
import ScamCheck from './pages/ScamCheck'
import Assistant from './pages/Assistant'
import Help from './pages/Help'
import Dashboard from './pages/Dashboard'
import './App.css'

function getRoute(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/home') return { page: 'home' }
  if (path === '/schemes') return { page: 'schemes' }
  const schemeMatch = path.match(/^\/schemes\/([^/]+)$/)
  if (schemeMatch) {
    try {
      return { page: 'scheme', schemeId: decodeURIComponent(schemeMatch[1]) }
    } catch {
      return { page: 'not-found' }
    }
  }
  if (['/scam', '/assistant', '/help', '/dashboard'].includes(path)) {
    return { page: path.slice(1) }
  }
  return { page: 'not-found' }
}

function App() {
  const [pathname, setPathname] = useState(location.pathname)
  const [authOpen, setAuthOpen] = useState(false)
  const [user, setUser] = useState(getStoredUser)
  const [serviceStatus, setServiceStatus] = useState('checking')
  const { page: route, schemeId } = getRoute(pathname)

  useEffect(() => {
    const onPopState = () => setPathname(location.pathname)
    const onUnauthorized = () => setUser(null)
    window.addEventListener('popstate', onPopState)
    window.addEventListener('cybersetu:unauthorized', onUnauthorized)
    health().then(() => setServiceStatus('online')).catch(() => setServiceStatus('offline'))
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('cybersetu:unauthorized', onUnauthorized)
    }
  }, [])

  const navigate = (next) => {
    const path = next.startsWith('/') ? next : `/${next}`
    window.history.pushState({}, '', path)
    setPathname(window.location.pathname)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const logout = () => {
    clearAuth()
    setUser(null)
    navigate('home')
  }

  return (
    <div className="app">
      <AppHeader
        route={route}
        navigate={navigate}
        user={user}
        onLogout={logout}
        onSignIn={() => setAuthOpen(true)}
        serviceStatus={serviceStatus}
      />

      <main>
        {route === 'home' && <Home navigate={navigate} />}
        {route === 'schemes' && <Schemes navigate={navigate} />}
        {route === 'scheme' && <SchemeDetail id={schemeId} navigate={navigate} />}
        {route === 'scam' && <ScamCheck user={user} openAuth={() => setAuthOpen(true)} />}
        {route === 'assistant' && <Assistant navigate={navigate} />}
        {route === 'help' && <Help user={user} openAuth={() => setAuthOpen(true)} />}
        {route === 'dashboard' && <Dashboard user={user} />}
        {route === 'not-found' && <Home navigate={navigate} />}
      </main>

      {authOpen && (
        <AuthModal
          close={() => setAuthOpen(false)}
          onAuth={nextUser => {
            setUser(nextUser)
            setAuthOpen(false)
          }}
        />
      )}
    </div>
  )
}

export default App
