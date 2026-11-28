import { useEffect, useRef, useState } from 'react'
import { Bell, LogOut, Menu } from 'lucide-react'
import Avatar from './Avatar'
import NotificationPanel from './NotificationPanel'
import { useApp, useTotals } from '../store'
import { dateKey, formatDate } from '../data'

const TODAY = dateKey()

export default function Topbar({ title, subtitle, onMenu, onNavigate }) {
  const { user, logout, notifications } = useApp()
  const { debtors } = useTotals()
  const [panelOpen, setPanelOpen] = useState(false)
  const bellRef = useRef(null)
  const audience = user.role === 'admin' ? 'admin' : user.studentId
  const unread = notifications.filter((item) => item.audience === audience && !item.read).length

  useEffect(() => {
    if (!panelOpen) return undefined
    const onDown = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) setPanelOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setPanelOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [panelOpen])

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="icon-btn menu-toggle" onClick={onMenu} aria-label="Menyu">
          <Menu size={20} />
        </button>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="topbar-right">
        <div className="topbar-date">{formatDate(TODAY)}</div>
        <div className="bell-wrap" ref={bellRef}>
          <button
            type="button"
            className={`topbar-bell ${panelOpen ? 'bell-open' : ''}`}
            onClick={() => setPanelOpen((value) => !value)}
            title="Bildirishnomalar"
            aria-label="Bildirishnomalar"
            aria-expanded={panelOpen}
          >
            <Bell size={19} />
            {unread > 0 && <span className="bell-count">{unread}</span>}
          </button>
          {panelOpen && (
            <NotificationPanel
              audience={audience}
              debtorCount={debtors.length}
              onClose={() => setPanelOpen(false)}
              onNavigate={(page) => { onNavigate(page); setPanelOpen(false) }}
            />
          )}
        </div>
        <div className="topbar-user">
          <Avatar name={user.name} color={user.role === 'admin' ? '#6366f1' : '#0ea5e9'} size={36} />
          <div>
            <strong>{user.name}</strong>
            <span>{user.role === 'admin' ? 'Admin' : 'O‘quvchi'}</span>
          </div>
          <button type="button" className="icon-btn topbar-logout" onClick={logout} title="Chiqish" aria-label="Chiqish">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </header>
  )
}
