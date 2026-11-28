import {
  CalendarCheck,
  Coins,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  LogOut,
  Settings2,
  UserRound,
  UsersRound,
  Wallet,
  X,
} from 'lucide-react'
import Avatar from './Avatar'
import { useApp } from '../store'

const adminNav = [
  { id: 'dashboard', label: 'Boshqaruv paneli', icon: LayoutDashboard },
  { id: 'students', label: 'O‘quvchilar', icon: UsersRound },
  { id: 'attendance', label: 'Davomat · keldi/ketdi', icon: CalendarCheck },
  { id: 'payments', label: 'To‘lovlar va qarzdorlik', icon: Wallet },
  { id: 'messages', label: 'Xabarlar va so‘rovlar', icon: MessageSquare },
  { id: 'settings', label: 'Sozlamalar', icon: Settings2 },
]

const studentNav = [
  { id: 'profile', label: 'Mening profilim', icon: UserRound },
  { id: 'my-attendance', label: 'Mening davomatim', icon: CalendarCheck },
  { id: 'my-payments', label: 'Mening to‘lovlarim', icon: Wallet },
  { id: 'exercises', label: 'Mashqlar va listening', icon: Coins },
  { id: 'messages', label: 'Xabarlar', icon: MessageSquare },
  { id: 'account', label: 'Hisob sozlamalari', icon: Settings2 },
]

export default function Sidebar({ active, onChange, open, onClose }) {
  const { user, settings, logout } = useApp()
  const items = user.role === 'admin' ? adminNav : studentNav

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={22} /></div>
          <div className="brand-text">
            <strong>{settings.academyName}</strong>
            <span>O‘quvchilar CRM tizimi</span>
          </div>
          <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Menyu yopish">
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">{user.role === 'admin' ? 'Boshqaruv' : 'Shaxsiy kabinet'}</div>
        <nav className="sidebar-nav">
          {items.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`nav-item ${active === id ? 'nav-active' : ''}`}
              onClick={() => {
                onChange(id)
                onClose()
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {active === id && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-user">
          <Avatar name={user.name} color={user.role === 'admin' ? '#6366f1' : '#0ea5e9'} size={38} />
          <div className="sidebar-user-info">
            <strong>{user.name}</strong>
            <span>{user.role === 'admin' ? 'Administrator' : 'O‘quvchi'}</span>
          </div>
          <button type="button" className="icon-btn" onClick={logout} title="Chiqish" aria-label="Chiqish">
            <LogOut size={17} />
          </button>
        </div>
      </aside>
    </>
  )
}
