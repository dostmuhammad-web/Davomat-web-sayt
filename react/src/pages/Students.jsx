import { useMemo, useState } from 'react'
import { Copy, KeyRound, Pencil, Plus, Search, Trash2, UsersRound } from 'lucide-react'
import Avatar from '../components/Avatar'
import { StudentStatusBadge } from '../components/Badges'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import { useApp } from '../store'
import { dateKey, formatMoney } from '../data'

const emptyForm = {
  name: '', phone: '', email: '', course: 'Frontend', group: '', status: 'active',
  username: '', password: '123456', startDate: dateKey(), notes: '',
}

export default function Students() {
  const { students, payments, settings, addStudent, updateStudent, deleteStudent } = useApp()
  const [search, setSearch] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [credentials, setCredentials] = useState(null)
  const pageSize = 12

  const debtFor = useMemo(() => {
    const map = new Map()
    payments.forEach((item) => map.set(item.studentId, (map.get(item.studentId) || 0) + Math.max(0, item.amount - item.paidAmount)))
    return map
  }, [payments])

  const courses = useMemo(() => [...new Set(students.map((student) => student.course))].sort(), [students])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return students.filter((student) => {
      const matchQuery = !query || [student.name, student.phone, student.username, student.group].join(' ').toLowerCase().includes(query)
      return matchQuery && (courseFilter === 'all' || student.course === courseFilter) && (statusFilter === 'all' || student.status === statusFilter)
    })
  }, [students, search, courseFilter, statusFilter])

  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)

  const editing = modal && modal !== 'add' ? modal : null

  const openAdd = () => {
    let number = students.length + 1
    while (students.some((student) => student.username === `student${number}`)) number += 1
    setForm({ ...emptyForm, username: `student${number}`, startDate: dateKey() })
    setModal('add')
    setError('')
  }

  const openEdit = (student) => {
    setForm({ ...student })
    setModal(student.id)
    setError('')
  }

  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.username.trim() || !form.password.trim()) {
      setError('Ism, telefon, login va parol to‘ldirilishi shart')
      return
    }
    if (students.some((student) => student.username.toLowerCase() === form.username.trim().toLowerCase() && student.id !== editing)) {
      setError('Bu login allaqachon ishlatilgan')
      return
    }
    const payload = {
      name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(),
      course: form.course, group: form.group.trim(), status: form.status,
      username: form.username.trim(), password: form.password, startDate: form.startDate, notes: form.notes.trim(),
    }
    if (editing) updateStudent(editing, payload)
    else addStudent(payload)
    setModal(null)
  }

  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const input = document.createElement('textarea')
      input.value = value
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      input.remove()
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h2>O‘quvchilar <span className="count-pill">{students.length.toLocaleString('uz-UZ')}</span></h2>
          <p>Har bir o‘quvchining alohida hisobi mavjud</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}><Plus size={17} /> O‘quvchi qo‘shish</button>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Ism, telefon, login yoki guruh bo‘yicha qidirish" />
          </div>
          <select className="select" value={courseFilter} onChange={(event) => { setCourseFilter(event.target.value); setPage(1) }}>
            <option value="all">Barcha kurslar</option>
            {courses.map((course) => <option key={course} value={course}>{course}</option>)}
          </select>
          <select className="select" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }}>
            <option value="all">Barcha holatlar</option>
            <option value="active">Faol</option>
            <option value="frozen">Muzlatilgan</option>
            <option value="graduated">Bitirgan</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>O‘quvchi</th><th>Telefon</th><th>Kurs / guruh</th><th>Qarzdorlik</th><th>Holat</th><th>Hisob</th><th className="align-right">Harakatlar</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="person-cell">
                      <Avatar name={student.name} color={student.color} size={36} />
                      <div><strong>{student.name}</strong><span>{student.email || '—'}</span></div>
                    </div>
                  </td>
                  <td className="mono">{student.phone}</td>
                  <td><strong className="cell-main">{student.course}</strong><span className="cell-sub">{student.group}</span></td>
                  <td><strong className={`money ${debtFor.get(student.id) ? 'danger' : 'success'}`}>{formatMoney(debtFor.get(student.id) || 0, settings.currency)}</strong></td>
                  <td><StudentStatusBadge status={student.status} /></td>
                  <td><button type="button" className="link-btn" onClick={() => setCredentials(student)}><KeyRound size={14} /> {student.username}</button></td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" title="Tahrirlash" onClick={() => openEdit(student)}><Pencil size={16} /></button>
                      <button type="button" className="icon-btn danger-icon" title="O‘chirish" onClick={() => setDeleting(student)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr><td colSpan="7"><div className="empty-state"><UsersRound size={28} /><p>Hech bir o‘quvchi topilmadi</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} setPage={setPage} total={filtered.length} pageSize={pageSize} />
      </section>

      {modal !== null && (
        <Modal title={editing ? 'O‘quvchini tahrirlash' : 'Yangi o‘quvchi qo‘shish'} subtitle="Hisob ma’lumotlari avtomatik yaratiladi" onClose={() => setModal(null)} wide
          footer={<><button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Bekor qilish</button><button type="submit" form="student-form" className="btn btn-primary">Saqlash</button></>}>
          <form id="student-form" className="form-grid" onSubmit={submit}>
            <label className="field"><span>Full ism *</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Azizova Malika" /></label>
            <label className="field"><span>Telefon *</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+99890..." /></label>
            <label className="field"><span>Email</span><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" /></label>
            <label className="field"><span>Kurs</span><select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>{courses.map((course) => <option key={course}>{course}</option>)}</select></label>
            <label className="field"><span>Guruh</span><input value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} placeholder="FE-12" /></label>
            <label className="field"><span>Holat</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Faol</option><option value="frozen">Muzlatilgan</option><option value="graduated">Bitirgan</option></select></label>
            <label className="field"><span>Login *</span><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="malika" /></label>
            <label className="field"><span>Parol *</span><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            <label className="field"><span>Boshlagan sana</span><input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label>
            <label className="field"><span>Izoh</span><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Qo‘shimcha ma’lumot" /></label>
            {error && <div className="form-error form-full">{error}</div>}
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="O‘quvchini o‘chirish" onClose={() => setDeleting(null)}
          footer={<><button type="button" className="btn btn-outline" onClick={() => setDeleting(null)}>Bekor qilish</button><button type="button" className="btn btn-danger" onClick={() => { deleteStudent(deleting.id); setDeleting(null) }}>O‘chirish</button></>}>
          <p><strong>{deleting.name}</strong> va uning barcha davomat/to‘lov ma’lumotlari o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.</p>
        </Modal>
      )}

      {credentials && (
        <Modal title="Kirish ma’lumotlari" subtitle={credentials.name} onClose={() => setCredentials(null)}
          footer={<button type="button" className="btn btn-primary" onClick={() => setCredentials(null)}>Tayyor</button>}>
          <div className="credential-list">
            <div><span>Login</span><strong className="mono">{credentials.username}</strong><button type="button" className="icon-btn" onClick={() => copy(credentials.username)} title="Nusxalash"><Copy size={16} /></button></div>
            <div><span>Parol</span><strong className="mono">{credentials.password}</strong><button type="button" className="icon-btn" onClick={() => copy(credentials.password)} title="Nusxalash"><Copy size={16} /></button></div>
            <p>O‘quvchi tizimga kirganda faqat o‘z profilini ko‘radi.</p>
          </div>
        </Modal>
      )}
    </div>
  )
}
