import { useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, CircleDollarSign, Pencil, Plus, Search, Trash2, TriangleAlert, Wallet } from 'lucide-react'
import Avatar from '../components/Avatar'
import { PaymentBadge } from '../components/Badges'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import { useApp } from '../store'
import { dateKey, formatDate, formatMoney, formatMonth, monthKey } from '../data'

export default function Payments() {
  const { students, payments, settings, togglePayment, savePayment, deletePayment } = useApp()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState('all')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(null)
  const [studentQuery, setStudentQuery] = useState('')
  const [deleting, setDeleting] = useState(null)
  const pageSize = 12

  const studentById = useMemo(() => new Map(students.map((student) => [student.id, student])), [students])
  const months = useMemo(() => [...new Set(payments.map((item) => item.month))].sort().reverse(), [payments])

  const totals = useMemo(() => {
    const debt = payments.reduce((sum, item) => sum + Math.max(0, item.amount - item.paidAmount), 0)
    const paid = payments.reduce((sum, item) => sum + item.paidAmount, 0)
    const due = payments.reduce((sum, item) => sum + item.amount, 0)
    const debtors = new Set(payments.filter((item) => item.amount > item.paidAmount).map((item) => item.studentId))
    return { debt, paid, due, debtors: debtors.size }
  }, [payments])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return payments.filter((item) => {
      const student = studentById.get(item.studentId)
      const matchQuery = !query || [student?.name, student?.phone, student?.group, item.month].join(' ').toLowerCase().includes(query)
      const matchTab = tab === 'debt' ? item.amount > item.paidAmount : tab === 'paid' ? item.amount <= item.paidAmount : true
      return matchQuery && matchTab && (month === 'all' || item.month === month)
    })
  }, [payments, studentById, search, tab, month])

  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)

  const studentOptions = useMemo(() => {
    const query = studentQuery.trim().toLowerCase()
    const matched = students.filter((student) =>
      !query || [student.name, student.group, student.username].join(' ').toLowerCase().includes(query),
    )
    const selected = students.find((student) => student.id === form?.studentId)
    const list = selected && !matched.includes(selected) ? [selected, ...matched] : matched
    return list.slice(0, 50)
  }, [students, studentQuery, form?.studentId])

  const openAdd = () => {
    setForm({ studentId: students[0]?.id || '', month: monthKey(), amount: settings.coursePrice, paidAmount: 0, method: 'Naqd', dueDate: `${monthKey()}-${String(settings.paymentDay).padStart(2, '0')}` })
    setStudentQuery('')
    setEditing(null)
  }

  const openEdit = (item) => {
    setForm({ ...item })
    setStudentQuery('')
    setEditing(item.id)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!form.studentId || !form.month || Number(form.amount) <= 0) return
    const amount = Number(form.amount)
    const paidAmount = Math.min(amount, Math.max(0, Number(form.paidAmount) || 0))
    const status = paidAmount >= amount ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid'
    savePayment({
      ...(editing ? { id: editing } : {}),
      studentId: form.studentId,
      month: form.month,
      amount,
      paidAmount,
      status,
      dueDate: form.dueDate || `${form.month}-10`,
      paidAt: status === 'paid' ? (form.paidAt || dateKey()) : null,
      method: status === 'unpaid' ? '' : form.method,
    })
    setForm(null)
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h2>To‘lovlar va qarzdorlik</h2>
          <p>Kurs puli berildi / berilmadi holatini boshqaring</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={17} /> To‘lov qo‘shish</button>
      </div>

      <div className="stats-grid stats-grid-4">
        <div className="mini-stat"><CircleDollarSign size={19} className="text-indigo" /><div><span>Jami hisoblangan</span><strong>{formatMoney(totals.due, settings.currency)}</strong></div></div>
        <div className="mini-stat"><CheckCircle2 size={19} className="text-green" /><div><span>To‘langan</span><strong>{formatMoney(totals.paid, settings.currency)}</strong></div></div>
        <div className="mini-stat"><TriangleAlert size={19} className="text-rose" /><div><span>Qarzdorlik</span><strong>{formatMoney(totals.debt, settings.currency)}</strong></div></div>
        <div className="mini-stat"><Wallet size={19} className="text-amber" /><div><span>Qarzdor o‘quvchilar</span><strong>{totals.debtors.toLocaleString('uz-UZ')}</strong></div></div>
      </div>

      <section className="card">
        <div className="tabs-row">
          <div className="tabs">
            <button type="button" className={tab === 'all' ? 'tab-active' : ''} onClick={() => { setTab('all'); setPage(1) }}>Barchasi <span>{payments.length.toLocaleString('uz-UZ')}</span></button>
            <button type="button" className={tab === 'paid' ? 'tab-active' : ''} onClick={() => { setTab('paid'); setPage(1) }}>Berildi</button>
            <button type="button" className={tab === 'debt' ? 'tab-active' : ''} onClick={() => { setTab('debt'); setPage(1) }}>Qarzdorlik <span>{totals.debtors.toLocaleString('uz-UZ')}</span></button>
          </div>
          <div className="toolbar toolbar-inline">
            <div className="search-box"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="O‘quvchi qidirish" /></div>
            <select className="select" value={month} onChange={(event) => { setMonth(event.target.value); setPage(1) }}>
              <option value="all">Barcha oylar</option>
              {months.map((item) => <option key={item} value={item}>{formatMonth(item)}</option>)}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>O‘quvchi</th><th>Oy</th><th>Summa</th><th>To‘langan</th><th>Holat</th><th>Tolov sanasi</th><th className="align-right">Harakatlar</th></tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const student = studentById.get(item.studentId)
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="person-cell">
                        <Avatar name={student?.name || '?'} color={student?.color} size={34} />
                        <div><strong>{student?.name || 'O‘chirilgan'}</strong><span>{student?.group || '—'}</span></div>
                      </div>
                    </td>
                    <td><strong className="cell-main">{formatMonth(item.month)}</strong><span className="cell-sub"><CalendarClock size={12} /> {formatDate(item.dueDate)} gacha</span></td>
                    <td className="mono">{formatMoney(item.amount, settings.currency)}</td>
                    <td><strong className={`money ${item.paidAmount ? 'success' : 'danger'}`}>{formatMoney(item.paidAmount, settings.currency)}</strong></td>
                    <td>
                      <div className="status-cell">
                        <button type="button" className={`toggle-pill ${item.status === 'paid' ? 'toggle-on' : ''}`} onClick={() => togglePayment(item.id)} title="Berildi / berilmadi">
                          <span className="toggle-knob" />
                        </button>
                        <PaymentBadge status={item.status} />
                      </div>
                    </td>
                    <td className="muted-cell">{item.paidAt ? formatDate(item.paidAt) : '—'}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn" title="Tahrirlash" onClick={() => openEdit(item)}><Pencil size={16} /></button>
                        <button type="button" className="icon-btn danger-icon" title="O‘chirish" onClick={() => setDeleting(item)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {visible.length === 0 && <tr><td colSpan="7"><div className="empty-state"><Wallet size={28} /><p>To‘lov topilmadi</p></div></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={page} setPage={setPage} total={filtered.length} pageSize={pageSize} />
      </section>

      {form && (
        <Modal title={editing ? 'To‘lovni tahrirlash' : 'Yangi to‘lov'} subtitle="Kurs puli va to‘langan summa" onClose={() => setForm(null)}
          footer={<><button type="button" className="btn btn-outline" onClick={() => setForm(null)}>Bekor qilish</button><button type="submit" form="payment-form" className="btn btn-primary">Saqlash</button></>}>
          <form id="payment-form" className="form-grid" onSubmit={submit}>
            <label className="field form-full"><span>O‘quvchi qidirish</span><input value={studentQuery} onChange={(event) => setStudentQuery(event.target.value)} placeholder="Ism, guruh yoki login" /></label>
            <label className="field form-full"><span>O‘quvchi</span><select value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })}>{studentOptions.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.group}</option>)}</select></label>
            {students.length > 50 && !studentQuery && <div className="setting-note form-full">Ro‘yxatdagi dastlabki 50 ta o‘quvchi ko‘rsatiladi. Topish uchun qidirish maydonidan foydalaning.</div>}
            <label className="field"><span>Oy</span><input type="month" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })} /></label>
            <label className="field"><span>To‘lov muddati</span><input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
            <label className="field"><span>Kurs puli</span><input type="number" min="0" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
            <label className="field"><span>To‘langan summa</span><input type="number" min="0" value={form.paidAmount} onChange={(event) => setForm({ ...form, paidAmount: event.target.value })} /></label>
            <label className="field form-full"><span>To‘lov usuli</span><select value={form.method} onChange={(event) => setForm({ ...form, method: event.target.value })}><option>Naqd</option><option>Karta</option><option>O‘tkazma</option></select></label>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="To‘lovni o‘chirish" onClose={() => setDeleting(null)}
          footer={<><button type="button" className="btn btn-outline" onClick={() => setDeleting(null)}>Bekor qilish</button><button type="button" className="btn btn-danger" onClick={() => { deletePayment(deleting.id); setDeleting(null) }}>O‘chirish</button></>}>
          <p>Bu to‘lov yozuvi butunlay o‘chiriladi.</p>
        </Modal>
      )}
    </div>
  )
}
