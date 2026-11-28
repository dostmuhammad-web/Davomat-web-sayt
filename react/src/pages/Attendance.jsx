import { useMemo, useState } from 'react'
import { CalendarDays, CheckCircle2, Clock3, RotateCcw, Search, UserRoundX, UsersRound } from 'lucide-react'
import Avatar from '../components/Avatar'
import { AttendanceBadge } from '../components/Badges'
import Pagination from '../components/Pagination'
import { useApp } from '../store'
import { dateKey, formatDate, timeNow } from '../data'

export default function Attendance() {
  const { students, attendance, settings, markArrival, markDeparture, saveAttendance, clearAttendance } = useApp()
  const [date, setDate] = useState(dateKey())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const pageSize = 12

  const records = useMemo(() => {
    const map = new Map()
    attendance.filter((item) => item.date === date).forEach((item) => map.set(item.studentId, item))
    return map
  }, [attendance, date])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return students.filter((student) => {
      const record = records.get(student.id)
      const status = record?.checkIn ? record.status : 'absent'
      const matchQuery = !query || [student.name, student.phone, student.group].join(' ').toLowerCase().includes(query)
      return matchQuery && (statusFilter === 'all' || status === statusFilter)
    })
  }, [students, records, search, statusFilter])

  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)
  const arrived = filtered.filter((student) => records.get(student.id)?.checkIn).length
  const left = filtered.filter((student) => records.get(student.id)?.checkOut).length
  const late = filtered.filter((student) => records.get(student.id)?.status === 'late').length
  const absent = filtered.length - arrived

  const setStatus = (student, status) => {
    const record = records.get(student.id)
    if (status === 'absent') {
      saveAttendance(student.id, date, { status, checkIn: null, checkOut: null })
      return
    }
    saveAttendance(student.id, date, {
      status,
      checkIn: record?.checkIn || (date === dateKey() ? timeNow() : '09:00'),
    })
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h2>Davomat · keldi / ketdi</h2>
          <p>Har kuni o‘quvchilarning kelish va ketish vaqtini qayd eting</p>
        </div>
        <div className="heading-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDate(dateKey())}>Bugun</button>
          <div className="input-icon date-input"><CalendarDays size={16} /><input type="date" value={date} onChange={(event) => { setDate(event.target.value); setPage(1) }} /></div>
        </div>
      </div>

      <div className="stats-grid stats-grid-4">
        <div className="mini-stat"><CheckCircle2 size={19} className="text-green" /><div><span>Keldi</span><strong>{arrived.toLocaleString('uz-UZ')}</strong></div></div>
        <div className="mini-stat"><Clock3 size={19} className="text-amber" /><div><span>Kechikdi</span><strong>{late.toLocaleString('uz-UZ')}</strong></div></div>
        <div className="mini-stat"><UsersRound size={19} className="text-blue" /><div><span>Ketdi</span><strong>{left.toLocaleString('uz-UZ')}</strong></div></div>
        <div className="mini-stat"><UserRoundX size={19} className="text-rose" /><div><span>Kelmadi</span><strong>{absent.toLocaleString('uz-UZ')}</strong></div></div>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="O‘quvchi yoki guruh qidirish" />
          </div>
          <select className="select" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }}>
            <option value="all">Barcha holatlar</option>
            <option value="present">Keldi</option>
            <option value="late">Kechikdi</option>
            <option value="absent">Kelmadi</option>
          </select>
          <span className="toolbar-note">{formatDate(date)} · dars boshlanishi {settings.lessonStart}</span>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>O‘quvchi</th><th>Guruh</th><th>Keldi</th><th>Ketdi</th><th>Holat</th><th className="align-right">Belgilash</th></tr>
            </thead>
            <tbody>
              {visible.map((student) => {
                const record = records.get(student.id)
                const status = record?.checkIn ? record.status : 'absent'
                return (
                  <tr key={student.id}>
                    <td>
                      <div className="person-cell">
                        <Avatar name={student.name} color={student.color} size={34} />
                        <div><strong>{student.name}</strong><span>{student.course}</span></div>
                      </div>
                    </td>
                    <td className="mono">{student.group}</td>
                    <td><span className={`time-chip ${record?.checkIn ? 'time-ok' : 'time-empty'}`}><CheckCircle2 size={14} /> {record?.checkIn || '—'}</span></td>
                    <td><span className={`time-chip ${record?.checkOut ? 'time-ok' : 'time-empty'}`}><Clock3 size={14} /> {record?.checkOut || '—'}</span></td>
                    <td>
                      <select className="status-select" value={status} onChange={(event) => setStatus(student, event.target.value)}>
                        <option value="present">Keldi</option>
                        <option value="late">Kechikdi</option>
                        <option value="absent">Yo‘q</option>
                      </select>
                      <AttendanceBadge status={status} />
                    </td>
                    <td>
                      <div className="row-actions justify-end">
                        <button type="button" className={`btn btn-sm ${record?.checkIn ? 'btn-soft' : 'btn-primary'}`} onClick={() => markArrival(student.id, settings.lessonStart, date)}>Keldi</button>
                        <button type="button" className="btn btn-sm btn-outline" disabled={!record?.checkIn || Boolean(record?.checkOut)} onClick={() => markDeparture(student.id, date)}>Ketdi</button>
                        {record && <button type="button" className="icon-btn" title="O‘chirish" onClick={() => clearAttendance(student.id, date)}><RotateCcw size={15} /></button>}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {visible.length === 0 && <tr><td colSpan="6"><div className="empty-state"><UsersRound size={28} /><p>Bu kunda o‘quvchi topilmadi</p></div></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={page} setPage={setPage} total={filtered.length} pageSize={pageSize} />
      </section>
    </div>
  )
}
