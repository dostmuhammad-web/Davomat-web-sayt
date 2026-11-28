import { useMemo, useState } from 'react'
import { CalendarCheck, CheckCircle2, Clock3, GraduationCap, LockKeyhole, Mail, Phone, Save, TriangleAlert, UserRound, Wallet } from 'lucide-react'
import Avatar from '../components/Avatar'
import { AttendanceBadge, PaymentBadge, StudentStatusBadge } from '../components/Badges'
import Pagination from '../components/Pagination'
import { useApp } from '../store'
import { formatDate, formatMoney, formatMonth } from '../data'

export default function StudentPortal({ active }) {
  const app = useApp()
  const { user, students, attendance, payments, settings, changePassword, updateOwnProfile } = app
  const student = students.find((item) => item.id === user.studentId)
  const [page, setPage] = useState(1)

  const myAttendance = useMemo(
    () => attendance.filter((item) => item.studentId === user.studentId).sort((a, b) => b.date.localeCompare(a.date)),
    [attendance, user.studentId],
  )
  const myPayments = useMemo(
    () => payments.filter((item) => item.studentId === user.studentId).sort((a, b) => b.month.localeCompare(a.month)),
    [payments, user.studentId],
  )
  const paidCount = myAttendance.filter((item) => item.checkIn).length
  const attendanceRate = myAttendance.length ? Math.round((paidCount / myAttendance.length) * 100) : 0
  const debt = myPayments.reduce((sum, item) => sum + Math.max(0, item.amount - item.paidAmount), 0)
  const paid = myPayments.reduce((sum, item) => sum + item.paidAmount, 0)

  if (!student) return <div className="empty-state"><UserRound size={32} /><p>O‘quvchi ma’lumotlari topilmadi</p></div>

  if (active === 'profile' || active === 'my-attendance') {
    const records = active === 'profile' ? myAttendance.slice(0, 8) : myAttendance.slice((page - 1) * 10, page * 10)
    return (
      <div className="page-stack">
        <div className="student-hero">
          <Avatar name={student.name} color={student.color} size={76} />
          <div className="student-hero-info">
            <span>Shaxsiy kabinet</span>
            <h2>Assalomu alaykum, {student.name.split(' ').slice(-1)[0]}!</h2>
            <p>O‘zingizning davomat va to‘lov ma’lumotlaringizni bu yerda ko‘rasiz.</p>
            <div className="hero-chips"><span>{student.course}</span><span>{student.group}</span><StudentStatusBadge status={student.status} /></div>
          </div>
        </div>

        <div className="stats-grid stats-grid-4">
          <div className="mini-stat"><CalendarCheck size={19} className="text-green" /><div><span>Davomat foizi</span><strong>{attendanceRate}%</strong></div></div>
          <div className="mini-stat"><CheckCircle2 size={19} className="text-indigo" /><div><span>Kelgan kunlar</span><strong>{paidCount.toLocaleString('uz-UZ')}</strong></div></div>
          <div className="mini-stat"><Wallet size={19} className="text-blue" /><div><span>To‘langan</span><strong>{formatMoney(paid, settings.currency)}</strong></div></div>
          <div className="mini-stat"><TriangleAlert size={19} className="text-rose" /><div><span>Qarzdorlik</span><strong>{formatMoney(debt, settings.currency)}</strong></div></div>
        </div>

        {active === 'profile' ? (
          <div className="dashboard-grid">
            <section className="card">
              <div className="card-head"><div><h3>Shaxsiy ma’lumotlar</h3><p>Tizimdagi profilingiz</p></div><UserRound size={18} className="muted-icon" /></div>
              <div className="info-list">
                <div><span><UserRound size={15} /> Full ism</span><strong>{student.name}</strong></div>
                <div><span><Phone size={15} /> Telefon</span><strong className="mono">{student.phone}</strong></div>
                <div><span><Mail size={15} /> Email</span><strong>{student.email || '—'}</strong></div>
                <div><span><GraduationCap size={15} /> Kurs</span><strong>{student.course}</strong></div>
                <div><span><CalendarCheck size={15} /> Guruh</span><strong>{student.group || '—'}</strong></div>
                <div><span><Clock3 size={15} /> Boshlagan sana</span><strong>{formatDate(student.startDate)}</strong></div>
                <div><span><LockKeyhole size={15} /> Login</span><strong className="mono">{student.username}</strong></div>
              </div>
            </section>
            <section className="card">
              <div className="card-head"><div><h3>So‘nggi davomat</h3><p>Oxirgi kunlar</p></div></div>
              <div className="mini-list">
                {records.map((item) => (
                  <div className="mini-row" key={item.id}>
                    <div className="mini-info"><strong>{formatDate(item.date)}</strong><span>{item.checkIn || '—'} — {item.checkOut || '—'}</span></div>
                    <AttendanceBadge status={item.checkIn ? item.status : 'absent'} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <section className="card">
            <div className="card-head"><div><h3>Mening davomatim</h3><p>Jami {myAttendance.length.toLocaleString('uz-UZ')} ta yozuv</p></div></div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Sana</th><th>Holat</th><th>Keldi</th><th>Ketdi</th></tr></thead>
                <tbody>
                  {records.map((item) => (
                    <tr key={item.id}>
                      <td><strong className="cell-main">{formatDate(item.date)}</strong></td>
                      <td><AttendanceBadge status={item.checkIn ? item.status : 'absent'} /></td>
                      <td className="mono">{item.checkIn || '—'}</td>
                      <td className="mono">{item.checkOut || '—'}</td>
                    </tr>
                  ))}
                  {records.length === 0 && <tr><td colSpan="4"><div className="empty-state"><CalendarCheck size={28} /><p>Davomat yozuvi yo‘q</p></div></td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination page={page} setPage={setPage} total={myAttendance.length} pageSize={10} />
          </section>
        )}

        <div className="info-strip"><Phone size={17} /><span>Savollar bo‘yicha administratorga murojaat qiling: {settings.phone}</span></div>
      </div>
    )
  }

  if (active === 'my-payments') {
    const records = myPayments.slice((page - 1) * 10, page * 10)
    return (
      <div className="page-stack">
        <div className="page-heading"><div><h2>Mening to‘lovlarim</h2><p>Kurs pulining berilgan / berilmagan holati</p></div></div>
        <div className="stats-grid stats-grid-4">
          <div className="mini-stat"><Wallet size={19} className="text-indigo" /><div><span>Jami hisoblangan</span><strong>{formatMoney(myPayments.reduce((sum, item) => sum + item.amount, 0), settings.currency)}</strong></div></div>
          <div className="mini-stat"><CheckCircle2 size={19} className="text-green" /><div><span>To‘langan</span><strong>{formatMoney(paid, settings.currency)}</strong></div></div>
          <div className="mini-stat"><TriangleAlert size={19} className="text-rose" /><div><span>Qarzdorlik</span><strong>{formatMoney(debt, settings.currency)}</strong></div></div>
          <div className="mini-stat"><CalendarCheck size={19} className="text-amber" /><div><span>To‘lovlar soni</span><strong>{myPayments.length.toLocaleString('uz-UZ')}</strong></div></div>
        </div>
        {debt > 0 && <div className="alert-banner"><TriangleAlert size={18} /><span>Sizning qarzdorligingiz <strong>{formatMoney(debt, settings.currency)}</strong>. To‘lov muddati: har oyning {settings.paymentDay}-kuni.</span></div>}
        <section className="card">
          <div className="card-head"><div><h3>To‘lov tarixi</h3><p>Oy bo‘yicha kurs puli</p></div></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Oy</th><th>Kurs puli</th><th>To‘langan</th><th>Holat</th><th>To‘lov usuli</th></tr></thead>
              <tbody>
                {records.map((item) => (
                  <tr key={item.id}>
                    <td><strong className="cell-main">{formatMonth(item.month)}</strong><span className="cell-sub">{formatDate(item.dueDate)} gacha</span></td>
                    <td className="mono">{formatMoney(item.amount, settings.currency)}</td>
                    <td className={`mono ${item.paidAmount ? 'text-green' : 'text-rose'}`}>{formatMoney(item.paidAmount, settings.currency)}</td>
                    <td><PaymentBadge status={item.status} /></td>
                    <td className="muted-cell">{item.method || '—'}</td>
                  </tr>
                ))}
                {records.length === 0 && <tr><td colSpan="5"><div className="empty-state"><Wallet size={28} /><p>To‘lov yozuvi yo‘q</p></div></td></tr>}
              </tbody>
            </table>
          </div>
          <Pagination page={page} setPage={setPage} total={myPayments.length} pageSize={10} />
        </section>
      </div>
    )
  }

  return <AccountSettings student={student} changePassword={changePassword} updateOwnProfile={updateOwnProfile} />
}

function AccountSettings({ student, changePassword, updateOwnProfile }) {
  const [profile, setProfile] = useState({ name: student.name, phone: student.phone, email: student.email || '' })
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' })
  const [message, setMessage] = useState(null)

  const saveProfile = (event) => {
    event.preventDefault()
    updateOwnProfile(profile)
    setMessage({ type: 'success', text: 'Ma’lumotlar saqlandi' })
  }

  const savePassword = (event) => {
    event.preventDefault()
    if (passwords.next.length < 6) {
      setMessage({ type: 'error', text: 'Yangi parol kamida 6 belgidan iborat bo‘lishi kerak' })
      return
    }
    if (passwords.next !== passwords.confirm) {
      setMessage({ type: 'error', text: 'Yangi parollar mos kelmadi' })
      return
    }
    const result = changePassword(passwords.current, passwords.next)
    setMessage(result.ok ? { type: 'success', text: 'Parol o‘zgartirildi' } : { type: 'error', text: result.message })
    if (result.ok) setPasswords({ current: '', next: '', confirm: '' })
  }

  return (
    <div className="page-stack">
      <div className="page-heading"><div><h2>Hisob sozlamalari</h2><p>Shaxsiy ma’lumot va parolni o‘zgartirish</p></div></div>
      {message && <div className={`form-message ${message.type}`}>{message.text}</div>}
      <div className="settings-grid">
        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon indigo"><UserRound size={19} /></div><div><h3>Shaxsiy ma’lumotlar</h3><p>Ko‘rinadigan ma’lumotlaringiz</p></div></div>
          <form className="form-grid" onSubmit={saveProfile}>
            <label className="field form-full"><span>Full ism</span><input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
            <label className="field"><span>Telefon</span><input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></label>
            <label className="field"><span>Email</span><input value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} /></label>
            <div className="form-full"><button type="submit" className="btn btn-primary"><Save size={16} /> Saqlash</button></div>
          </form>
        </section>
        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon rose"><LockKeyhole size={19} /></div><div><h3>Parolni o‘zgartirish</h3><p>Hisobingiz xavfsizligi</p></div></div>
          <form className="form-grid" onSubmit={savePassword}>
            <label className="field form-full"><span>Joriy parol</span><input type="password" value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} /></label>
            <label className="field"><span>Yangi parol</span><input type="password" value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} /></label>
            <label className="field"><span>Qayta parol</span><input type="password" value={passwords.confirm} onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })} /></label>
            <div className="form-full"><button type="submit" className="btn btn-primary"><LockKeyhole size={16} /> Parolni o‘zgartirish</button></div>
          </form>
        </section>
      </div>
    </div>
  )
}
