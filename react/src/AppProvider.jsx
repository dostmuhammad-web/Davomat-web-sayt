import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppContext, computeTotals } from './store'
import { addDays, createSeedState, dateKey, defaultSettings, emptyWallet, timeNow, uid } from './data'

const STATE_KEY = 'bilimvatan-crm-state-v2'
const USER_KEY = 'bilimvatan-crm-user-v1'
const SAVE_DELAY = 300

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {}
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') return null
  const arrays = [raw.students, raw.users, raw.attendance, raw.payments, raw.notifications, raw.messages]
  if (!arrays.every(Array.isArray)) return null
  const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {}
  return {
    students: raw.students,
    users: raw.users,
    attendance: raw.attendance,
    payments: raw.payments,
    notifications: raw.notifications,
    messages: raw.messages,
    wallets: raw.wallets && typeof raw.wallets === 'object' ? raw.wallets : {},
    settings: { ...defaultSettings, ...settings },
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(() => normalizeState(readStorage(STATE_KEY, null)) || createSeedState())
  const [user, setUser] = useState(() => readStorage(USER_KEY, null))

  useEffect(() => {
    const save = () => writeStorage(STATE_KEY, JSON.stringify(state))
    const flush = () => save()
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    const timer = window.setTimeout(save, SAVE_DELAY)
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [state])

  useEffect(() => {
    writeStorage(USER_KEY, user ? JSON.stringify(user) : null)
  }, [user])

  const login = useCallback(
    (username, password) => {
      const found = state.users.find(
        (item) => item.username.trim().toLowerCase() === String(username).trim().toLowerCase() && item.password === password,
      )
      if (!found) return { ok: false, message: 'Login yoki parol noto‘g‘ri' }
      const student = found.studentId ? state.students.find((s) => s.id === found.studentId) : null
      if (found.studentId && !student) return { ok: false, message: 'Bu hisobga tegishli o‘quvchi topilmadi' }
      setUser({ ...found, name: student?.name || found.name })
      return { ok: true, role: found.role }
    },
    [state.users, state.students],
  )

  const logout = useCallback(() => setUser(null), [])

  const addStudent = useCallback((student) => {
    const id = uid()
    const created = {
      ...student,
      id,
      color: ['#6366f1', '#0ea5e9', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6'][Math.floor(Math.random() * 6)],
    }
    setState((prev) => ({
      ...prev,
      students: [created, ...prev.students],
      users: [...prev.users, { id: `us-${id}`, username: student.username, password: student.password, role: 'student', name: student.name, studentId: id }],
    }))
    return created
  }, [])

  const updateStudent = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((student) => (student.id === id ? { ...student, ...patch } : student)),
      users: prev.users.map((account) =>
        account.studentId === id
          ? {
              ...account,
              username: patch.username ?? account.username,
              password: patch.password ?? account.password,
              name: patch.name ?? account.name,
            }
          : account,
      ),
    }))
  }, [])

  const deleteStudent = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((student) => student.id !== id),
      users: prev.users.filter((account) => account.studentId !== id),
      attendance: prev.attendance.filter((record) => record.studentId !== id),
      payments: prev.payments.filter((record) => record.studentId !== id),
    }))
  }, [])

  const saveAttendance = useCallback((studentId, date, patch) => {
    setState((prev) => {
      const index = prev.attendance.findIndex((record) => record.studentId === studentId && record.date === date)
      if (index === -1) {
        const record = { id: uid(), studentId, date, status: 'present', checkIn: null, checkOut: null, ...patch }
        return { ...prev, attendance: [...prev.attendance, record] }
      }
      return {
        ...prev,
        attendance: prev.attendance.map((record, i) => (i === index ? { ...record, ...patch } : record)),
      }
    })
  }, [])

  const markArrival = useCallback(
    (studentId, lessonStart = '09:00', date = dateKey()) => {
      const now = date === dateKey() ? timeNow() : '09:00'
      saveAttendance(studentId, date, { checkIn: now, status: now > lessonStart ? 'late' : 'present' })
    },
    [saveAttendance],
  )

  const markDeparture = useCallback(
    (studentId, date = dateKey()) => {
      saveAttendance(studentId, date, { checkOut: date === dateKey() ? timeNow() : '17:00' })
    },
    [saveAttendance],
  )

  const clearAttendance = useCallback((studentId, date = dateKey()) => {
    setState((prev) => ({ ...prev, attendance: prev.attendance.filter((record) => !(record.studentId === studentId && record.date === date)) }))
  }, [])

  const togglePayment = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((payment) => {
        if (payment.id !== id) return payment
        if (payment.status === 'paid') return { ...payment, status: 'unpaid', paidAmount: 0, paidAt: null, method: '' }
        return { ...payment, status: 'paid', paidAmount: payment.amount, paidAt: dateKey(), method: payment.method || 'Naqd' }
      }),
    }))
  }, [])

  const savePayment = useCallback((payment) => {
    setState((prev) => ({
      ...prev,
      payments: payment.id
        ? prev.payments.map((item) => (item.id === payment.id ? { ...item, ...payment } : item))
        : [...prev.payments, { ...payment, id: uid() }],
    }))
  }, [])

  const deletePayment = useCallback((id) => {
    setState((prev) => ({ ...prev, payments: prev.payments.filter((payment) => payment.id !== id) }))
  }, [])

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  const changePassword = useCallback(
    (currentPassword, newPassword) => {
      if (!user || user.password !== currentPassword) return { ok: false, message: 'Joriy parol noto‘g‘ri' }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((account) => (account.id === user.id ? { ...account, password: newPassword } : account)),
        students: prev.students.map((student) =>
          student.id === user.studentId ? { ...student, password: newPassword } : student,
        ),
      }))
      setUser((prev) => ({ ...prev, password: newPassword }))
      return { ok: true }
    },
    [user],
  )

  const updateOwnProfile = useCallback(
    (patch) => {
      if (!user?.studentId) return
      setState((prev) => ({
        ...prev,
        students: prev.students.map((student) => (student.id === user.studentId ? { ...student, ...patch } : student)),
      }))
      setUser((prev) => ({ ...prev, name: patch.name || prev.name }))
    },
    [user],
  )

  const resetDemo = useCallback(() => {
    setState(createSeedState())
    setUser(null)
  }, [])

  const notify = useCallback((audience, type, title, body, extra = {}) => {
    const createdAt = new Date().toISOString()
    setState((prev) => ({
      ...prev,
      notifications: [{ id: uid(), audience, type, title, body, createdAt, read: false, ...extra }, ...prev.notifications],
    }))
  }, [])

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => (item.id === id ? { ...item, read: true } : item)),
    }))
  }, [])

  const markAllNotificationsRead = useCallback((audience) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => (item.audience === audience ? { ...item, read: true } : item)),
    }))
  }, [])

  const deleteNotification = useCallback((id) => {
    setState((prev) => ({ ...prev, notifications: prev.notifications.filter((item) => item.id !== id) }))
  }, [])

  const sendMessage = useCallback(({ studentIds, body, bodies = {}, kind = 'debt', approval = false }) => {
    if (!studentIds.length || !body.trim()) return { ok: false, message: 'Xabar matni yoki qabul qiluvchilar tanlanmagan' }
    const id = uid()
    const createdAt = new Date().toISOString()
    const text = body.trim()
    const message = { id, from: 'admin', fromName: 'Administrator', kind, body: text, bodies, createdAt, studentIds, status: approval ? 'pending' : 'sent' }
    setState((prev) => {
      const approvalNotice = approval
        ? [{ id: uid(), audience: 'admin', type: 'approval', title: 'Xabar uchun ruxsat so‘raldi', body: `${studentIds.length} ta o‘quvchiga yuborish tasdiqlanishi kerak.`, createdAt, read: false, messageId: id }]
        : []
      const delivered = approval ? [] : studentIds.map((studentId) => ({
        id: uid(), audience: studentId, type: 'message', title: 'Administratordan xabar', body: bodies[studentId] || text, createdAt, read: false, messageId: id,
      }))
      return { ...prev, messages: [message, ...prev.messages], notifications: [...approvalNotice, ...delivered, ...prev.notifications] }
    })
    return { ok: true, pending: approval }
  }, [])

  const sendRequest = useCallback(
    ({ studentId, body, kind = 'request' }) => {
      if (!body.trim()) return { ok: false, message: 'So‘rov matni bo‘sh bo‘lmasligi kerak' }
      const id = uid()
      const createdAt = new Date().toISOString()
      const text = body.trim()
      const author = state.students.find((item) => item.id === studentId)?.name || 'O‘quvchi'
      const message = { id, from: 'student', fromName: author, studentId, kind, body: text, createdAt, status: 'pending', studentIds: [] }
      setState((prev) => ({
        ...prev,
        messages: [message, ...prev.messages],
        notifications: [{ id: uid(), audience: 'admin', type: 'request', title: 'Yangi so‘rov', body: `${author}: ${text}`, createdAt, read: false, messageId: id }, ...prev.notifications],
      }))
      return { ok: true }
    },
    [state.students],
  )

  const resolveMessage = useCallback(
    (id, approved) => {
      const message = state.messages.find((item) => item.id === id)
      if (!message || message.status !== 'pending') return { ok: false }
      const createdAt = new Date().toISOString()
      setState((prev) => {
        const notices = []
        if (message.from === 'admin' && approved) {
          message.studentIds.forEach((studentId) => notices.push({
            id: uid(), audience: studentId, type: 'message', title: 'Administratordan xabar', body: message.bodies?.[studentId] || message.body, createdAt, read: false, messageId: id,
          }))
        }
        if (message.from === 'student') {
          notices.push({
            id: uid(), audience: message.studentId, type: 'system',
            title: approved ? 'So‘rovingiz tasdiqlandi' : 'So‘rovingiz rad etildi',
            body: approved ? `Administrator so‘rovingizni tasdiqladi: ${message.body}` : `Administrator so‘rovingizni rad etdi: ${message.body}`,
            createdAt, read: false, messageId: id,
          })
        }
        return {
          ...prev,
          messages: prev.messages.map((item) => (item.id === id ? { ...item, status: approved ? 'sent' : 'rejected', resolvedAt: createdAt } : item)),
          notifications: [...notices, ...prev.notifications.map((item) => (item.messageId === id ? { ...item, read: true } : item))],
        }
      })
      return { ok: true }
    },
    [state.messages],
  )

  const completeExercise = useCallback(
    (studentId, exercise) => {
      const wallet = state.wallets[studentId] || emptyWallet()
      if (wallet.completed?.[exercise.id]) return { ok: false, message: 'Bu mashq allaqachon bajarilgan' }
      const createdAt = new Date().toISOString()
      setState((prev) => {
        const current = prev.wallets[studentId] || emptyWallet()
        return {
          ...prev,
          wallets: {
            ...prev.wallets,
            [studentId]: {
              ...current,
              coins: current.coins + exercise.coins,
              xp: current.xp + exercise.xp,
              completed: { ...current.completed, [exercise.id]: createdAt },
            },
          },
          notifications: [{
            id: uid(), audience: studentId, type: 'reward', title: 'Tanga yutdingiz!',
            body: `${exercise.title} mashqi uchun ${exercise.coins} tanga va ${exercise.xp} XP olginiz.`,
            createdAt, read: false,
          }, ...prev.notifications],
        }
      })
      return { ok: true, coins: exercise.coins, xp: exercise.xp }
    },
    [state.wallets],
  )

  const claimDaily = useCallback(
    (studentId) => {
      const wallet = state.wallets[studentId] || emptyWallet()
      const today = dateKey()
      if (wallet.lastClaim === today) return { ok: false, message: 'Bugungi uchun olingan' }
      const streak = wallet.lastClaim === addDays(-1) ? (wallet.streak || 0) + 1 : 1
      const coins = (state.settings.dailyBonus || 20) + Math.min(streak, 7) * 2
      const createdAt = new Date().toISOString()
      setState((prev) => {
        const current = prev.wallets[studentId] || emptyWallet()
        return {
          ...prev,
          wallets: { ...prev.wallets, [studentId]: { ...current, coins: current.coins + coins, streak, lastClaim: today } },
          notifications: [{ id: uid(), audience: studentId, type: 'reward', title: 'Kunlik mukofot', body: `${streak}-kunlik mukofot sifatida ${coins} tanga olginiz.`, createdAt, read: false }, ...prev.notifications],
        }
      })
      return { ok: true, coins }
    },
    [state.wallets, state.settings.dailyBonus],
  )

  const buyReward = useCallback(
    (studentId, reward) => {
      const wallet = state.wallets[studentId] || emptyWallet()
      if (wallet.badges?.includes(reward.id)) return { ok: false, message: 'Bu mukofot allaqachon sizda' }
      if (wallet.coins < reward.cost) return { ok: false, message: `Yetarli tanga yo‘q. Kerak: ${reward.cost}` }
      setState((prev) => {
        const current = prev.wallets[studentId] || emptyWallet()
        return {
          ...prev,
          wallets: { ...prev.wallets, [studentId]: { ...current, coins: current.coins - reward.cost, badges: [...(current.badges || []), reward.id] } },
          notifications: [{ id: uid(), audience: studentId, type: 'reward', title: 'Mukofot olindi', body: `${reward.name} nishoni sizga berildi.`, createdAt: new Date().toISOString(), read: false }, ...prev.notifications],
        }
      })
      return { ok: true }
    },
    [state.wallets],
  )

  const totals = useMemo(() => computeTotals(state), [state])

  const value = useMemo(
    () => ({
      ...state,
      user,
      totals,
      login,
      logout,
      addStudent,
      updateStudent,
      deleteStudent,
      markArrival,
      markDeparture,
      saveAttendance,
      clearAttendance,
      togglePayment,
      savePayment,
      deletePayment,
      updateSettings,
      changePassword,
      updateOwnProfile,
      resetDemo,
      notify,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      sendMessage,
      sendRequest,
      resolveMessage,
      completeExercise,
      claimDaily,
      buyReward,
    }),
    [
      state,
      user,
      totals,
      login,
      logout,
      addStudent,
      updateStudent,
      deleteStudent,
      markArrival,
      markDeparture,
      saveAttendance,
      clearAttendance,
      togglePayment,
      savePayment,
      deletePayment,
      updateSettings,
      changePassword,
      updateOwnProfile,
      resetDemo,
      notify,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      sendMessage,
      sendRequest,
      resolveMessage,
      completeExercise,
      claimDaily,
      buyReward,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
