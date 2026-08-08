import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Setup from './pages/Setup.jsx'
import Prayer from './pages/Prayer.jsx'
import Dua from './pages/Dua.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/setup" element={<Setup />} />
      <Route path="/prayer" element={<Prayer />} />
      <Route path="/dua" element={<Dua />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  )
}
