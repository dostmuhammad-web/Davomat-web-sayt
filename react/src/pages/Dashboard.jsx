import { useMemo } from 'react'
import { ArrowRight, CalendarCheck, CheckCircle2, Clock3, Plus, TriangleAlert, UserRoundX, UsersRound, Wallet } from 'lucide-react'
import Avatar from '../components/Avatar'
import { PaymentBadge } from '../components/Badges'
import { useApp, useTotals } from '../store'
import { addDays, dateKey, formatDate, formatMoney } from '../data'

export default function Dashboard({ goTo }) {
  const { students, attendance, payments, settings, markArrival, markDeparture } = useApp()
  const totals = useTotals()
  const today = dateKey()

  const recordFor = useMemo(() => {
    const map = new Map()
    attendance.filter((item) => item.date === today).forEach((item) => map.set(item.studentId, item))
    return map
  }, [attendance, today])

  const debtFor = useMemo(() => {
    const map = new Map()
    payments.forEach((item) => {
      const value = (map.get(item.studentId) || 0) + Math.max(0, item.amount - item.paidAmount)
      map.set(item.studentId, value)
    })
    return map
  }, [payments])

  const chart = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const key = addDays(index - 6)
      return { key, count: attendance.filter((item) => item.date === key && item.checkIn).length }
    })
  }, [attendance])
  const maxCount = Math.max(1, ...chart.map((item) => item.count))

  const topDebtors = useMemo(
    () => [...students].sort((a, b) => (debtFor.get(b.id) || 0) - (debtFor.get(a.id) || 0)).slice(0, 5),
    [students, debtFor],
  )

  const recentPayments = useMemo(
    () => payments.filter((item) => item.status === 'paid').slice(-5).reverse(),
    [payments],
  )
  const studentById = useMemo(() => new Map(students.map((student) => [student.id, student])), [students])

  const cards = [
    { icon: UsersRound, label: 'Jami o‘quvchilar', value: students.length.toLocaleString('uz-UZ'), hint: `${totals.activeStudents.length.toLocaleString('uz-UZ')} ta faol`, tone: 'indigo' },
    { icon: CalendarCheck, label: 'Bugun kelganlar', value: `${totals.arrived.toLocaleString('uz-UZ')} / ${totals.activeStudents.length.toLocaleString('uz-UZ')}`, hint: `${totals.late} kechikdi`, tone: 'green' },
    { icon: Wallet, label: 'To‘langan summa', value: formatMoney(totals.totalPaid, totals.currency), hint: `Jami: ${formatMoney(totals.totalDue, totals.currency)}`, tone: 'blue' },
    { icon: TriangleAlert, label: 'Qarzdorlik', value: formatMoney(totals.debt, totals.currency), hint: `${totals.debtors.length.toLocaleString('uz-UZ')} ta o‘quvchi`, tone: 'rose' },
  ]

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h2>Assalomu alaykum, Administrator</h2>
          <p>Bugungi holat va asosiy ko‘rsatkichlar</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => goTo('students')}>
          <Plus size={17} /> O‘quvchi qo‘shish
        </button>
      </div>

      <div className="stats-grid">
        {cards.map(({ icon: Icon, label, value, hint, tone }) => (
          <div className={`stat-card stat-${tone}`} key={label}>
            <div className="stat-icon"><Icon size={20} /></div>
            <div>
              <span className="stat-label">{label}</span>
              <strong className="stat-value">{value}</strong>
              <span className="stat-hint">{hint}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Bugungi davomat</h3>
              <p>Keldi / ketdi belgilash</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => goTo('attendance')}>
              Barchasi <ArrowRight size={15} />
            </button>
          </div>
          <div className="quick-list">
            {totals.activeStudents.slice(0, 8).map((student) => {
              const record = recordFor.get(student.id)
              return (
                <div className="quick-row" key={student.id}>
                  <Avatar name={student.name} color={student.color} size={36} />
                  <div className="quick-person">
                    <strong>{student.name}</strong>
                    <span>{student.group} · {student.course}</span>
                  </div>
                  <div className="quick-times">
                    <span className={record?.checkIn ? 'time-ok' : 'time-empty'}><CheckCircle2 size={13} /> {record?.checkIn || '—'}</span>
                    <span className={record?.checkOut ? 'time-ok' : 'time-empty'}><Clock3 size={13} /> {record?.checkOut || '—'}</span>
                  </div>
                  <div className="quick-actions">
                    <button
                      type="button"
                      className={`btn btn-sm ${record?.checkIn ? 'btn-soft' : 'btn-primary'}`}
                      onClick={() => markArrival(student.id, settings.lessonStart)}
                    >
                      Keldi
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={!record?.checkIn || Boolean(record?.checkOut)}
                      onClick={() => markDeparture(student.id)}
                    >
                      Ketdi
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Haftalik davomat</h3>
              <p>Kelgan o‘quvchilar soni</p>
            </div>
            <CalendarCheck size={18} className="muted-icon" />
          </div>
          <div className="bar-chart">
            {chart.map((item) => (
              <div className="bar-column" key={item.key} title={`${formatDate(item.key)}: ${item.count}`}>
                <span className="bar-value">{item.count}</span>
                <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(4, (item.count / maxCount) * 100)}%` }} /></div>
                <span className="bar-label">{formatDate(item.key, false)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Eng ko‘p qarzdorlar</h3>
              <p>To‘lov holatiga ko‘ra</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => goTo('payments')}>
              Barchasi <ArrowRight size={15} />
            </button>
          </div>
          <div className="mini-list">
            {topDebtors.map((student) => (
              <div className="mini-row" key={student.id}>
                <Avatar name={student.name} color={student.color} size={34} />
                <div className="mini-info">
                  <strong>{student.name}</strong>
                  <span>{student.group}</span>
                </div>
                <strong className="money danger">{formatMoney(debtFor.get(student.id) || 0, totals.currency)}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>So‘nggi to‘lovlar</h3>
              <p>Kirim qilingan to‘lovlar</p>
            </div>
            <PaymentBadge status="paid" />
          </div>
          <div className="mini-list">
            {recentPayments.length === 0 && <p className="empty-text">Hozircha to‘lov yo‘q</p>}
            {recentPayments.map((payment) => {
              const student = studentById.get(payment.studentId)
              return (
                <div className="mini-row" key={payment.id}>
                  <Avatar name={student?.name || '?'} color={student?.color} size={34} />
                  <div className="mini-info">
                    <strong>{student?.name || 'O‘chirilgan o‘quvchi'}</strong>
                    <span>{formatDate(payment.paidAt)}</span>
                  </div>
                  <strong className="money success">{formatMoney(payment.paidAmount, totals.currency)}</strong>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <div className="info-strip">
        <UserRoundX size={18} />
        <span>Jami {students.length.toLocaleString('uz-UZ')} ta o‘quvchi ro‘yxatga olingan. Ma’lumotlar brauzerda saqlanadi.</span>
      </div>
    </div>
  )
}
