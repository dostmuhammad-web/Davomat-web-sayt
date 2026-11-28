import { createContext, useContext } from 'react'
import { dateKey } from './data'

export const AppContext = createContext(null)

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}

export function computeTotals(state) {
  const { students, attendance, payments, settings } = state
  const today = dateKey()
  const activeStudents = students.filter((student) => student.status === 'active')
  const todayRecords = attendance.filter((record) => record.date === today)
  const debtorIds = new Set()
  let totalDue = 0
  let totalPaid = 0
  let debt = 0
  payments.forEach((item) => {
    const remaining = Math.max(0, item.amount - item.paidAmount)
    totalDue += item.amount
    totalPaid += item.paidAmount
    debt += remaining
    if (remaining > 0) debtorIds.add(item.studentId)
  })
  const debtors = students.filter((student) => debtorIds.has(student.id))
  return {
    activeStudents,
    todayRecords,
    arrived: todayRecords.filter((record) => record.checkIn).length,
    late: todayRecords.filter((record) => record.status === 'late').length,
    left: todayRecords.filter((record) => record.checkOut).length,
    totalDue,
    totalPaid,
    debt,
    debtors,
    currency: settings.currency,
  }
}

export function useTotals() {
  return useApp().totals
}
