import { Routes, Route, Navigate } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import { JournalProvider } from './context/JournalContext'
import { WilderTrailsProvider } from './wilder-trails/WilderTrailsContext'
import AppLayout from './components/AppLayout'
import AppLayoutWithoutFooter from './components/AppLayoutWithoutFooter'
import HomePage from './pages/HomePage'
import ConnectPage from './pages/ConnectPage'
import LandingPage from './pages/LandingPage'
import MissionPage from './pages/MissionPage'
import ExplorePage from './pages/ExplorePage'
import SurveyPage from './pages/SurveyPage'
import WilderIndexPage from './wilder-index/WilderIndexPage'
import FreeReading from './wilder-index/FreeReading'
import TrailCraftPage from './pages/TrailCraftPage'
import { WilderIndexProvider } from './wilder-index/WilderIndexContext'
import LocationPage from './wilder-trails/LocationPage'
import WhosComingPage from './wilder-trails/WhosComingPage'
import SetupPage from './wilder-trails/SetupPage'
import TrailsPage from './wilder-trails/TrailsPage'
import TrailDetailPage from './wilder-trails/TrailDetailPage'
import BlueprintPage from './blueprint/BlueprintPage'
import JoinPage from './pages/JoinPage'
import Nav from './components/Nav'
import BottomNav from './components/BottomNav'
import JournalPage from './journal/JournalPage'
import SkillsPassport from './skills/SkillsPassport'
import WilderHomesPage from './wilder-homes/WilderHomesPage'
import AITrailFinder from './wilder-trails/AITrailFinder'
import TrailCatalog from './wilder-trails/TrailCatalog'

function App() {
  return (
    <UserProvider>
      <JournalProvider>
        <WilderTrailsProvider>
          <WilderIndexProvider>
          <Nav />
          <div className="pb-20 md:pb-0">
          <Routes>
            <Route path="/" element={<WilderHomesPage />} />
            <Route path="/story" element={<HomePage />} />
            <Route path="/connect" element={<ConnectPage />} />
            <Route path="/discover" element={<FreeReading />} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="/welcome" element={<WilderIndexPage />} />
            <Route path="/trail-craft" element={<TrailCraftPage />} />
            <Route path="/landing" element={<HomePage />} />
            <Route element={<AppLayoutWithoutFooter />}>
              <Route path="/wilder-trails" element={<TrailCatalog />} />
              <Route path="/wilder-trails/location" element={<LocationPage />} />
              <Route path="/wilder-trails/whos-coming" element={<WhosComingPage />} />
              <Route path="/wilder-trails/trails" element={<TrailsPage />} />
              <Route path="/wilder-trails/ai-finder" element={<AITrailFinder />} />
              <Route path="/wilder-trails/:trailId" element={<TrailDetailPage />} />
              <Route path="/wilder-index" element={<Navigate to="/welcome" replace />} />
            </Route>
            <Route element={<AppLayout />}>
              <Route path="/wilder-philosophy" element={<MissionPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/wilder-homes" element={<WilderHomesPage />} />
              <Route path="/wilder-homes/builds/:slug" element={<Navigate to="/wilder-homes" replace />} />
              <Route path="/wilder-homes/premium/:slug" element={<Navigate to="/wilder-homes" replace />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/skills" element={<SkillsPassport />} />
              <Route path="/wilder-builds" element={<Navigate to="/wilder-homes" replace />} />
              <Route path="/wilder-builds/builds/:slug" element={<Navigate to="/wilder-homes" replace />} />
              <Route path="/blueprint" element={<BlueprintPage />} />
              <Route path="/survey" element={<SurveyPage />} />
            </Route>
          </Routes>
          </div>
          <BottomNav />
          </WilderIndexProvider>
        </WilderTrailsProvider>
      </JournalProvider>
    </UserProvider>
  )
}

export default App
