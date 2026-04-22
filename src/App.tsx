import { Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Balance from './screens/Balance'
import Chat from './screens/Chat'
import Goals from './screens/Goals'
import Home from './screens/Home'
import SignIn from './screens/SignIn'

// Root router with conditional bottom nav.
function App() {
  const location = useLocation()
  const showBottomNav = location.pathname !== '/'

  return (
    <div className="mobile-shell">
      <div className="route-shell">
        <Routes>
          <Route path="/" element={<SignIn />} />
          <Route path="/home" element={<Home />} />
          <Route path="/balance" element={<Balance />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </div>
      {showBottomNav && <BottomNav />}
    </div>
  )
}

export default App
