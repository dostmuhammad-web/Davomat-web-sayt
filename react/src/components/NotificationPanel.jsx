import { useState } from 'react'
import { CheckCheck, CircleDollarSign, Gift, Info, MessageSquare, Send, Trash2, X } from 'lucide-react'
import { useApp } from '../store'
import { timeAgo } from '../data'

const typeIcon = {
  debt: CircleDollarSign,
  approval: Send,
  request: MessageSquare,
  reward: Gift,
  message: MessageSquare,
  system: Info,
}

const typeClass = {
  debt: 'rose',
  approval: 'amber',
  request: 'amber',
  reward: 'green',
  message: 'indigo',
  system: 'blue',
}

export default function NotificationPanel({ audience, debtorCount, onClose, onNavigate }) {
  const { notifications, messages, markNotificationRead, markAllNotificationsRead, deleteNotification, resolveMessage } = useApp()
  const [tab, setTab] = useState('all')
  const list = notifications.filter((item) => item.audience === audience)
  const unread = list.filter((item) => !item.read)
  const visible = tab === 'unread' ? unread : list

  const openItem = (item) => {
    markNotificationRead(item.id)
    if (item.type === 'debt') onNavigate('payments')
    else if (item.type === 'reward') onNavigate('exercises')
    else if (item.type !== 'system') onNavigate('messages')
    onClose()
  }

  return (
    <div className="notice-panel" role="dialog" aria-label="Bildirishnomalar">
      <div className="notice-head">
        <div><strong>Bildirishnomalar</strong><span>{unread.length} ta o‘qilmagan</span></div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Yopish"><X size={17} /></button>
      </div>
      <div className="notice-tabs">
        <button type="button" className={tab === 'all' ? 'notice-tab-active' : ''} onClick={() => setTab('all')}>Barchasi <span>{list.length}</span></button>
        <button type="button" className={tab === 'unread' ? 'notice-tab-active' : ''} onClick={() => setTab('unread')}>O‘qilmagan <span>{unread.length}</span></button>
      </div>
      {audience === 'admin' && debtorCount > 0 && (
        <div className="notice-hint"><CircleDollarSign size={14} /> {debtorCount} ta o‘quvchida qarzdorlik bor</div>
      )}
      <div className="notice-list">
        {visible.map((item) => {
          const Icon = typeIcon[item.type] || Info
          const related = messages.find((message) => message.id === item.messageId)
          const pending = related?.status === 'pending'
          return (
            <div key={item.id} className={`notice-item ${item.read ? '' : 'notice-unread'}`} onClick={() => openItem(item)}>
              <div className={`notice-icon ${typeClass[item.type] || 'blue'}`}><Icon size={16} /></div>
              <div className="notice-body">
                <div className="notice-title"><strong>{item.title}</strong><span>{timeAgo(item.createdAt)}</span></div>
                <p>{item.body}</p>
                {pending && (item.type === 'approval' || item.type === 'request') && (
                  <div className="notice-actions" onClick={(event) => event.stopPropagation()}>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => resolveMessage(related.id, true)}>Tasdiqlash</button>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => resolveMessage(related.id, false)}>Rad etish</button>
                  </div>
                )}
              </div>
              <button type="button" className="icon-btn notice-delete" title="O‘chirish" aria-label="O‘chirish" onClick={(event) => { event.stopPropagation(); deleteNotification(item.id) }}><Trash2 size={14} /></button>
            </div>
          )
        })}
        {visible.length === 0 && <div className="notice-empty">Bildirishnoma yo‘q</div>}
      </div>
      <div className="notice-foot">
        <button type="button" onClick={() => markAllNotificationsRead(audience)}><CheckCheck size={15} /> Barchasini o‘qilgan qilish</button>
      </div>
    </div>
  )
}
