import { useEffect, useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Attendance from './pages/Attendance'
import Payments from './pages/Payments'
import Settings from './pages/Settings'
import StudentPortal from './pages/StudentPortal'
import Exercises from './pages/Exercises'
import Messages from './pages/Messages'
import { AppProvider } from './AppProvider'
import { useApp } from './store'
import './index.css'

const adminPages = {
  dashboard: { title: 'Boshqaruv paneli', subtitle: 'Tizimning umumiy holati', component: Dashboard },
  students: { title: 'O‘quvchilar', subtitle: 'Ro‘yxat, hisoblar va ma’lumotlar', component: Students },
  attendance: { title: 'Davomat', subtitle: 'Kelish va ketish vaqtlarini qayd etish', component: Attendance },
  payments: { title: 'To‘lovlar', subtitle: 'Kurs puli va qarzdorlik', component: Payments },
  messages: { title: 'Xabarlar va so‘rovlar', subtitle: 'Qarzdorlik eslatmalari, ruxsatlar', component: Messages },
  settings: { title: 'Sozlamalar', subtitle: 'Tizim parametrlari', component: Settings },
}

const studentPages = {
  profile: { title: 'Mening profilim', subtitle: 'Shaxsiy kabinet', component: StudentPortal },
  'my-attendance': { title: 'Mening davomatim', subtitle: 'Kelish va ketish tarixi', component: StudentPortal },
  'my-payments': { title: 'Mening to‘lovlarim', subtitle: 'Kurs puli holati', component: StudentPortal },
  exercises: { title: 'Mashqlar va listening', subtitle: 'Mashq qiling, tanga yig‘ing', component: Exercises },
  messages: { title: 'Xabarlar', subtitle: 'Administrator bilan aloqa', component: Messages },
  account: { title: 'Hisob sozlamalari', subtitle: 'Ma’lumot va parol', component: StudentPortal },
}

function Shell() {
  const { user, settings } = useApp()
  const [selection, setSelection] = useState({ userId: null, page: 'dashboard' })
  const [menuOpen, setMenuOpen] = useState(false)
  const active = selection.userId === user?.id ? selection.page : user?.role === 'admin' ? 'dashboard' : 'profile'
  const setActive = (page) => setSelection({ userId: user?.id, page })

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', settings.accent)
  }, [settings.accent])

  if (!user) return <Login />

  const pages = user.role === 'admin' ? adminPages : studentPages
  const current = pages[active] || pages[Object.keys(pages)[0]]
  const Page = current.component

  return (
    <div className="app-shell">
      <Sidebar active={active} onChange={setActive} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main-area">
        <Topbar title={current.title} subtitle={current.subtitle} onMenu={() => setMenuOpen(true)} onNavigate={setActive} />
        <main className="content">
          <Page goTo={setActive} active={active} />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Shell />
      </AppProvider>
    </ErrorBoundary>
  )
}
