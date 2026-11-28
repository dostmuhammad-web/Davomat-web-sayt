import { useMemo, useState } from 'react'
import { Check, CheckCircle2, Clock3, Inbox, MessageSquarePlus, Send, ShieldCheck, TriangleAlert, UsersRound, X } from 'lucide-react'
import Avatar from '../components/Avatar'
import { useApp } from '../store'
import { dateKey, formatDate, formatMoney, formatMonth, timeAgo } from '../data'

const templates = {
  debt: 'Assalomu alaykum! Sizda qarzdorlik bor. To‘lovni har oyning 10-kunigacha amalga oshirishingizni so‘raymiz. Rahmat!',
  reason: 'Assalomu alaykum! To‘lov kelmadi. Iltimos, kechikish sababini yozib yuboring.',
  attendance: 'Assalomu alaykum! Dars davomatiga e’tibor bering. Kechikish va yo‘qliklar hisobga olinadi.',
  custom: '',
}

const requestTypes = [
  { id: 'request', label: 'Umumiy so‘rov' },
  { id: 'debt', label: 'To‘lov muddati' },
  { id: 'reason', label: 'To‘lov kelmadi sababi' },
  { id: 'other', label: 'Boshqa' },
]

function statusBadge(status) {
  if (status === 'pending') return <span className="badge badge-amber"><Clock3 size={12} /> Kutmoqda</span>
  if (status === 'rejected') return <span className="badge badge-red"><X size={12} /> Rad etildi</span>
  return <span className="badge badge-green"><Check size={12} /> Yuborildi</span>
}

export default function Messages() {
  const app = useApp()
  const { user, students, payments, settings, messages, sendMessage, sendRequest, resolveMessage } = app
  const studentId = user.studentId
  const [notice, setNotice] = useState(null)
  const [tab, setTab] = useState('sent')
  const [mode, setMode] = useState('debtors')
  const [studentQuery, setStudentQuery] = useState('')
  const [studentChoice, setStudentChoice] = useState('')
  const [template, setTemplate] = useState('debt')
  const [body, setBody] = useState(templates.debt)
  const [requestType, setRequestType] = useState('request')
  const [requestText, setRequestText] = useState('')

  const debtMap = useMemo(() => {
    const result = new Map()
    payments.forEach((item) => {
      const remaining = Math.max(0, item.amount - item.paidAmount)
      if (remaining > 0) result.set(item.studentId, (result.get(item.studentId) || 0) + remaining)
    })
    return result
  }, [payments])

  const debtors = useMemo(() => students.filter((student) => debtMap.has(student.id)), [students, debtMap])
  const adminMessages = useMemo(() => messages.filter((item) => item.from === 'admin'), [messages])
  const studentRequests = useMemo(() => messages.filter((item) => item.from === 'student'), [messages])
  const pending = messages.filter((item) => item.status === 'pending')
  const myInbox = useMemo(() => messages.filter((item) => item.from === 'admin' && item.status === 'sent'
    && (item.studentIds?.includes(studentId) || item.toStudentId === studentId)), [messages, studentId])
  const myRequests = useMemo(() => messages.filter((item) => item.from === 'student' && item.studentId === studentId), [messages, studentId])

  const studentOptions = useMemo(() => {
    const query = studentQuery.trim().toLowerCase()
    const matched = students.filter((student) => !query || [student.name, student.group, student.username].join(' ').toLowerCase().includes(query))
    return matched.slice(0, 50)
  }, [students, studentQuery])

  const chooseTemplate = (value) => {
    setTemplate(value)
    setBody(templates[value])
  }

  const personalBody = (student) => {
    const items = payments.filter((item) => item.studentId === student.id && item.paidAmount < item.amount)
    const debt = debtMap.get(student.id) || 0
    const months = items.map((item) => formatMonth(item.month)).join(', ')
    const detail = debt > 0
      ? `${months} uchun to‘lov kelmadi. Qarzdorlik: ${formatMoney(debt, settings.currency)}${items[0]?.dueDate ? `, muddati: ${formatDate(items[0].dueDate)}` : ''}.`
      : 'Hozirda qarzdorligingiz yo‘q.'
    if (template === 'debt') return `Assalomu alaykum, ${student.name}! ${detail} Iltimos, to‘lovni amalga oshiring yoki kelmaganligi sababini yuboring.`
    if (template === 'reason') return `Assalomu alaykum, ${student.name}! ${detail} Iltimos, to‘lov kelmaganligi sababini yozib yuboring. Ruxsat so‘rovini ham shu yerga yozishingiz mumkin.`
    return body
  }

  const submitMessage = (event) => {
    event.preventDefault()
    const ids = mode === 'all' ? students.map((student) => student.id) : mode === 'debtors' ? debtors.map((student) => student.id) : studentChoice ? [studentChoice] : []
    if (!ids.length || !body.trim()) {
      setNotice({ type: 'error', text: 'Qabul qiluvchi va xabar matni tanlanishi kerak' })
      return
    }
    const bodies = Object.fromEntries(ids.map((id) => [id, personalBody(students.find((student) => student.id === id))]))
    const result = sendMessage({ studentIds: ids, body: ids.length === 1 ? bodies[ids[0]] : body, bodies, kind: template, approval: settings.requireApproval })
    setNotice({ type: 'success', text: result.ok ? (result.pending ? 'Xabar ruxsat uchun yuborildi' : `${ids.length} ta o‘quvchiga xabar yuborildi`) : result.message })
    setTab(result.pending ? 'pending' : 'sent')
  }

  const submitRequest = (event) => {
    event.preventDefault()
    const result = sendRequest({ studentId, body: requestText, kind: requestType })
    setNotice(result.ok ? { type: 'success', text: 'So‘rov administratorga yuborildi' } : { type: 'error', text: result.message })
    if (result.ok) setRequestText('')
  }

  const answerReason = (message) => {
    setTab('requests')
    setRequestType('reason')
    setRequestText(`Assalomu alaykum! ${message.body} To‘lov kelmaganligi sababi: `)
  }

  const resolve = (id, approved) => {
    resolveMessage(id, approved)
    setNotice({ type: 'success', text: approved ? 'Tasdiqlandi va xabar yuborildi' : 'Rad etildi' })
  }

  if (user.role === 'student') {
    return (
      <div className="page-stack">
        <div className="page-heading"><div><h2>Xabarlar</h2><p>Administrator xabarlari va so‘rovlaringiz</p></div></div>
        {notice && <div className={`form-message ${notice.type}`}>{notice.text}</div>}
        <div className="stats-grid stats-grid-4">
          <div className="mini-stat"><Inbox size={19} className="text-indigo" /><div><span>Kelgan xabarlar</span><strong>{myInbox.length}</strong></div></div>
          <div className="mini-stat"><Send size={19} className="text-blue" /><div><span>Yuborilgan so‘rovlar</span><strong>{myRequests.length}</strong></div></div>
          <div className="mini-stat"><Clock3 size={19} className="text-amber" /><div><span>Kutayotganlar</span><strong>{myRequests.filter((item) => item.status === 'pending').length}</strong></div></div>
          <div className="mini-stat"><CheckCircle2 size={19} className="text-green" /><div><span>Tasdiqlanganlar</span><strong>{myRequests.filter((item) => item.status === 'sent').length}</strong></div></div>
        </div>
        <section className="card">
          <div className="card-head"><div><h3>Administratorga so‘rov</h3><p>To‘lov muddati, davomat yoki boshqa masala bo‘yicha yozing</p></div><MessageSquarePlus size={18} className="muted-icon" /></div>
          <form className="form-grid message-form" onSubmit={submitRequest}>
            <label className="field form-full"><span>So‘rov turi</span><select value={requestType} onChange={(event) => setRequestType(event.target.value)}>{requestTypes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
            <label className="field form-full"><span>Xabar</span><textarea rows="4" value={requestText} onChange={(event) => setRequestText(event.target.value)} placeholder="So‘rovingizni yozing…" /></label>
            <div className="form-full"><button type="submit" className="btn btn-primary"><Send size={16} /> So‘rov yuborish</button></div>
          </form>
        </section>
        <div className="tabs-row tabs-standalone">
          <div className="tabs">
            <button type="button" className={tab === 'sent' ? 'tab-active' : ''} onClick={() => setTab('sent')}>Kelgan xabarlar <span>{myInbox.length}</span></button>
            <button type="button" className={tab === 'requests' ? 'tab-active' : ''} onClick={() => setTab('requests')}>Mening so‘rovlarim <span>{myRequests.length}</span></button>
          </div>
        </div>
        <section className="card">
          {tab === 'sent' ? (
            myInbox.length === 0 ? <div className="empty-state"><Inbox size={30} /><p>Hali xabar yo‘q</p></div> : (
              <div className="message-list">
                {myInbox.map((item) => (
                  <div className="message-item" key={item.id}>
                    <div className="message-icon indigo"><ShieldCheck size={18} /></div>
                    <div className="message-text"><strong>Administrator</strong><p>{item.body}</p><span>{timeAgo(item.createdAt)} · {dateKey(new Date(item.createdAt))}</span>
                      {(item.kind === 'debt' || item.kind === 'reason') && <div className="message-actions message-actions-inline"><button type="button" className="btn btn-sm btn-soft" onClick={() => answerReason(item)}>Sabab yuborish</button></div>}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            myRequests.length === 0 ? <div className="empty-state"><Send size={30} /><p>Hali so‘rov yuborilmagan</p></div> : (
              <div className="message-list">
                {myRequests.map((item) => (
                  <div className="message-item" key={item.id}>
                    <div className="message-icon amber"><Send size={18} /></div>
                    <div className="message-text"><strong>{requestTypes.find((type) => type.id === item.kind)?.label || 'So‘rov'}</strong><p>{item.body}</p><span>{timeAgo(item.createdAt)}</span></div>
                    {statusBadge(item.status)}
                  </div>
                ))}
              </div>
            )
          )}
        </section>
      </div>
    )
  }

  const tabMessages = tab === 'pending' ? adminMessages.filter((item) => item.status === 'pending') : tab === 'requests' ? studentRequests : tab === 'reasons' ? studentRequests.filter((item) => item.kind === 'reason') : adminMessages
  const recipientName = (item) => item.studentIds?.length === 1 ? students.find((student) => student.id === item.studentIds[0])?.name || 'O‘quvchi' : `${item.studentIds?.length || 0} ta o‘quvchi`
  const targetDebt = (item) => (item.studentIds || []).reduce((sum, id) => sum + (debtMap.get(id) || 0), 0)

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h2>Xabarlar va so‘rovlar</h2><p>Qarzdorlik eslatmalari va ruxsat so‘rovlarini boshqaring</p></div></div>
      {notice && <div className={`form-message ${notice.type}`}>{notice.text}</div>}
      <div className="stats-grid stats-grid-4">
        <div className="mini-stat"><TriangleAlert size={19} className="text-rose" /><div><span>Qarzdor o‘quvchilar</span><strong>{debtors.length}</strong></div></div>
        <div className="mini-stat"><CheckCircle2 size={19} className="text-green" /><div><span>Yuborilgan xabarlar</span><strong>{adminMessages.filter((item) => item.status === 'sent').length}</strong></div></div>
        <div className="mini-stat"><Clock3 size={19} className="text-amber" /><div><span>Ruxsat kutayotganlar</span><strong>{pending.filter((item) => item.from === 'admin').length}</strong></div></div>
        <div className="mini-stat"><UsersRound size={19} className="text-indigo" /><div><span>O‘quvchi so‘rovlari</span><strong>{studentRequests.length}</strong></div></div>
      </div>

      <section className="card">
        <div className="card-head"><div><h3>Xabar yuborish</h3><p>Qabul qiluvchilarni tanlab, eslatma matnini yozing</p></div><MessageSquarePlus size={18} className="muted-icon" /></div>
        <form className="form-grid message-form" onSubmit={submitMessage}>
          <label className="field"><span>Qabul qiluvchilar</span><select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="debtors">Qarzdor o‘quvchilar ({debtors.length})</option>
            <option value="all">Barcha o‘quvchilar ({students.length})</option>
            <option value="single">Bitta o‘quvchi</option>
          </select></label>
          <label className="field"><span>Shablon</span><select value={template} onChange={(event) => chooseTemplate(event.target.value)}>
            <option value="debt">Qarzdorlik eslatmasi</option>
            <option value="reason">To‘lov kelmadi — sabab so‘rash</option>
            <option value="attendance">Davomat haqida</option>
            <option value="custom">O‘zim yozaman</option>
          </select></label>
          {mode === 'single' && (
            <>
              <label className="field"><span>O‘quvchi qidirish</span><input value={studentQuery} onChange={(event) => setStudentQuery(event.target.value)} placeholder="Ism, guruh yoki login" /></label>
              <label className="field"><span>O‘quvchi</span><select value={studentChoice} onChange={(event) => setStudentChoice(event.target.value)}><option value="">Tanlang…</option>{studentOptions.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.group}</option>)}</select></label>
            </>
          )}
          <label className="field form-full"><span>Xabar matni</span><textarea rows="4" value={body} onChange={(event) => setBody(event.target.value)} /></label>
          <div className="form-full message-submit">
            <button type="submit" className="btn btn-primary"><Send size={16} /> {settings.requireApproval ? 'Ruxsat so‘rab yuborish' : 'Yuborish'}</button>
            {settings.requireApproval && <span className="setting-note">Xabar o‘quvchilarga faqat siz tasdiqlaganingizdan keyin yetkaziladi.</span>}
          </div>
        </form>
      </section>

      <div className="tabs-row tabs-standalone">
        <div className="tabs">
          <button type="button" className={tab === 'sent' ? 'tab-active' : ''} onClick={() => setTab('sent')}>Yuborilganlar <span>{adminMessages.filter((item) => item.status === 'sent').length}</span></button>
          <button type="button" className={tab === 'pending' ? 'tab-active' : ''} onClick={() => setTab('pending')}>Ruxsat kutayotganlar <span>{adminMessages.filter((item) => item.status === 'pending').length}</span></button>
          <button type="button" className={tab === 'requests' ? 'tab-active' : ''} onClick={() => setTab('requests')}>O‘quvchi so‘rovlari <span>{studentRequests.length}</span></button>
          <button type="button" className={tab === 'reasons' ? 'tab-active' : ''} onClick={() => setTab('reasons')}>Kelmagan to‘lov sabablari <span>{studentRequests.filter((item) => item.kind === 'reason').length}</span></button>
        </div>
      </div>

      <section className="card">
        {tabMessages.length === 0 ? <div className="empty-state"><Inbox size={30} /><p>Yozuv yo‘q</p></div> : (
          <div className="message-list">
            {tabMessages.map((item) => (
              <div className="message-item" key={item.id}>
                <div className={`message-icon ${item.from === 'admin' ? 'indigo' : 'amber'}`}>
                  {item.from === 'admin' ? <Send size={18} /> : <Avatar name={item.fromName} size={30} />}
                </div>
                <div className="message-text">
                  <strong>{item.from === 'admin' ? `Kimga: ${recipientName(item)}` : item.fromName}</strong>
                  <p>{item.body}</p>
                  <span>{timeAgo(item.createdAt)}{item.from === 'admin' && targetDebt(item) > 0 ? ` · jami qarzdorlik: ${formatMoney(targetDebt(item), settings.currency)}` : ''}</span>
                </div>
                {statusBadge(item.status)}
                {item.status === 'pending' && (
                  <div className="message-actions">
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => resolve(item.id, true)}><Check size={14} /> Tasdiqlash</button>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => resolve(item.id, false)}><X size={14} /> Rad etish</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
