import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Course from './pages/Course.jsx'
import Auth from './pages/Auth.jsx'
import Profile from './pages/Profile.jsx'
import Leaderboard from './pages/Leaderboard.jsx'
import Mentor from './pages/Mentor.jsx'
import Teacher from './pages/Teacher.jsx'
import UserProfile from './pages/UserProfile.jsx'
import { PanelLayout, Dashboard, MyCourses, MyTasks } from './pages/PanelPages.jsx'
import AchievementsPage from './pages/AchievementsPage.jsx'
import { useApp } from './store.jsx'
import { BRAND } from './data.js'
import Admin from './pages/Admin.jsx'

function Gate({ children, student }) {
  const { user } = useApp()
  return user ? <Navigate to={student} replace /> : children
}

export default function App() {
  const { pathname, state } = useLocation()
  useEffect(() => {
    // Navbardagi «Kurslar» bosilganda kurslar bölimiga, aks holda sahifa tepasiga
    if (state?.scroll) setTimeout(() => document.getElementById(state.scroll)?.scrollIntoView({ behavior: 'smooth' }), 60)
    else window.scrollTo(0, 0)
  }, [pathname, state])

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/kurs/:id" element={<Course />} />
        <Route path="/kiris" element={<Auth mode="login" />} />
        <Route path="/royxat" element={<Auth mode="register" />} />
        <Route path="/panel" element={<PanelLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="kurslar" element={<MyCourses />} />
          <Route path="vazifalar" element={<MyTasks />} />
          <Route path="yutuqlar" element={<AchievementsPage />} />
          <Route path="reyting" element={<Leaderboard />} />
          <Route path="profil" element={<Profile />} />
        </Route>
        <Route path="/profil" element={<Gate student="/panel/profil"><Profile /></Gate>} />
        <Route path="/mening-kurslarim" element={<Navigate to="/panel/kurslar" replace />} />
        <Route path="/reyting" element={<Gate student="/panel/reyting"><Leaderboard /></Gate>} />
        <Route path="/u/:id" element={<UserProfile />} />
        <Route path="/mentor/:id" element={<Mentor />} />
        <Route path="/ustoz" element={<Teacher />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="footer">© {new Date().getFullYear()} {BRAND}</footer>
    </>
  )
}
