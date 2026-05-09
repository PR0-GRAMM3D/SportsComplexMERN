import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import StaffNavbar from './components/StaffNavbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Facilities from './pages/Facilities'
import Events from './pages/Events'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Booking from './pages/Booking'
import Membership from './pages/Membership'
import ViewMembership from './pages/ViewMembership'
import StaffLogin from './pages/StaffLogin'
import StaffDashboard from './pages/StaffDashboard'
import AdminPanel from './pages/AdminPanel'
import NotFound from './pages/NotFound'

export default function App() {
  const location = useLocation()
  // Use the staff navbar for any /staff/* path. Keeping this in App means the
  // pages themselves don't need to know which navbar they're rendered under.
  const isStaffSection = location.pathname.startsWith('/staff')

  return (
    <div className="d-flex flex-column min-vh-100">
      {isStaffSection ? <StaffNavbar /> : <Navbar />}
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/facilities" element={<Facilities />} />
          <Route path="/events" element={<Events />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/membership" element={<ProtectedRoute><Membership /></ProtectedRoute>} />
          <Route path="/membership/view" element={<ProtectedRoute><ViewMembership /></ProtectedRoute>} />

          <Route path="/staff/login" element={<StaffLogin />} />
          <Route path="/staff/dashboard" element={<ProtectedRoute staffOnly><StaffDashboard /></ProtectedRoute>} />
          <Route path="/staff/admin" element={<ProtectedRoute staffOnly><AdminPanel /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
