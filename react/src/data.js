const pad = (n) => String(n).padStart(2, '0')

export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function dateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(days, from = new Date()) {
  const d = new Date(from)
  d.setDate(d.getDate() + days)
  return dateKey(d)
}

export function monthKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function addMonths(count, from = new Date()) {
  const d = new Date(from)
  d.setMonth(d.getMonth() + count, 1)
  return monthKey(d)
}

export function formatDate(key, withYear = true) {
  if (!key) return '—'
  const [y, m, d] = key.split('-').map(Number)
  if (!y || !m || !d) return key
  return new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: '2-digit',
    ...(withYear ? { year: 'numeric' } : {}),
  }).format(new Date(y, m - 1, d))
}

export function formatMonth(key) {
  if (!key) return '—'
  const [y, m] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('uz-UZ', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1))
}

export function formatMoney(value, currency = "so'm") {
  return `${new Intl.NumberFormat('uz-UZ').format(Math.round(Number(value) || 0))} ${currency}`
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export function timeNow() {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number)
  const [by, bm, bd] = b.split('-').map(Number)
  return Math.round((new Date(by, bm - 1, bd) - new Date(ay, am - 1, ad)) / 86400000)
}

const rawStudents = [
  ['Azizova Malika', '+998901234567', 'malika@example.com', 'Frontend', 'FE-12', 'active', 'malika', '123456', '2026-01-15', 'Ishbilarmon va juda faol.'],
  ['Karimov Bekzod', '+998901234568', 'bekzod@example.com', 'Backend', 'BE-07', 'active', 'bekzod', '123456', '2026-02-03', ''],
  ['Tursunova Nozima', '+998901234569', 'nozima@example.com', 'UX/UI Dizayn', 'UX-04', 'active', 'nozima', '123456', '2026-03-11', ''],
  ['Ergashov Javlon', '+998901234570', 'javlon@example.com', 'Frontend', 'FE-12', 'active', 'javlon', '123456', '2026-01-22', ''],
  ['Rahmatova Dilshoda', '+998901234571', 'dilshoda@example.com', 'Ingliz tili', 'EN-21', 'active', 'dilshoda', '123456', '2026-04-02', ''],
  ['Nurmatov Oybek', '+998901234572', 'oybek@example.com', 'Backend', 'BE-07', 'frozen', 'oybek', '123456', '2025-11-18', 'Vaqtincha to‘xtatgan.'],
  ['Sodiqova Shahnoza', '+998901234573', 'shahnoza@example.com', 'Marketing', 'MK-03', 'active', 'shahnoza', '123456', '2026-05-14', ''],
  ['Yusupov Diyor', '+998901234574', 'diyor@example.com', 'UX/UI Dizayn', 'UX-04', 'graduated', 'diyor', '123456', '2025-09-01', 'Kursni tugatgan.'],
]

const prices = { Frontend: 450000, Backend: 500000, 'UX/UI Dizayn': 480000, 'Ingliz tili': 350000, Marketing: 400000 }
const colors = ['#6366f1', '#0ea5e9', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6', '#f43f5e', '#22c55e']
const courses = Object.keys(prices)
const firstNames = ['Aziz', 'Bekzod', 'Javlon', 'Diyor', 'Oybek', 'Malika', 'Nozima', 'Dilshoda', 'Shahnoza', 'Sevara', 'Sardor', 'Komil', 'Nodira', 'Feruza', 'Rustam', 'Laziz', 'Maftuna', 'Zafari', 'Yulduz', 'Akmal']
const lastNames = ['Azizov', 'Karimov', 'Tursunov', 'Ergashov', 'Rahmatov', 'Nurmatov', 'Sodiqov', 'Yusupov', 'Aliyev', 'Valiyev', 'Ismoilov', 'Musayev', 'Qodirov', 'Rasulov', 'Saydov', 'Umarov', 'Xolmatov', 'Zokirov', 'G‘aniyev', 'Jo‘rayev']
export const STUDENT_COUNT = 1000

export const defaultSettings = {
  academyName: 'Bilim Vatan CRM',
  address: 'Toshkent sh., Chilonzor tumani, 9-mavze',
  phone: '+998 71 200 00 00',
  academicYear: '2026/2027',
  coursePrice: 450000,
  currency: "so'm",
  paymentDay: 10,
  lessonStart: '09:00',
  lessonDays: ['Du', 'Se', 'Ch', 'Pa', 'Ju'],
  accent: '#4f46e5',
  theme: 'light',
  reminders: true,
  requireApproval: true,
  dailyBonus: 20,
}

const baseExercises = [
  {
    id: 'ex-1', type: 'quiz', category: 'Grammatika', level: 'Boshlang‘ich', title: 'Present Simple',
    question: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], answer: 1,
    explanation: 'Present Simple da uchinchi shaxs uchun fe’lga -s qo‘shiladi: she goes.', coins: 10, xp: 20,
  },
  {
    id: 'ex-2', type: 'listening', category: 'Listening', level: 'Boshlang‘ich', title: 'Where does Anna work?',
    audioText: 'My name is Anna. I work in a library. I start at nine o’clock.',
    question: 'Where does Anna work?', options: ['At school', 'In a library', 'In a hospital', 'In a shop'], answer: 1,
    explanation: 'Matnda “I work in a library” deyilgan.', coins: 15, xp: 25,
  },
  {
    id: 'ex-3', type: 'quiz', category: 'Grammatika', level: 'O‘rta', title: 'For va since',
    question: 'I have been here ___ 2020.', options: ['for', 'since', 'in', 'from'], answer: 1,
    explanation: 'Aniq vaqt nuqtasidan boshlangan harakat uchun since ishlatiladi.', coins: 10, xp: 20,
  },
  {
    id: 'ex-4', type: 'listening', category: 'Listening', level: 'O‘rta', title: 'The blue bag',
    audioText: 'Yesterday Tom bought a blue bag and a black hat for his sister.',
    question: 'What colour was the bag?', options: ['Black', 'Blue', 'Red', 'White'], answer: 1,
    explanation: 'Matnda “a blue bag” deyilgan.', coins: 15, xp: 25,
  },
  {
    id: 'ex-5', type: 'quiz', category: 'Grammatika', level: 'O‘rta', title: 'Conditional sentences',
    question: 'If it ___ tomorrow, we will stay at home.', options: ['rain', 'rains', 'will rain', 'rained'], answer: 1,
    explanation: 'Birinci tur shartli gapda if bandida Present Simple ishlatiladi.', coins: 12, xp: 24,
  },
  {
    id: 'ex-6', type: 'listening', category: 'Listening', level: 'Yuqori', title: 'The train',
    audioText: 'The train leaves at half past seven from platform four. Please be early.',
    question: 'What time does the train leave?', options: ['07:00', '07:30', '08:30', '06:30'], answer: 1,
    explanation: '“Half past seven” soat 07:30 degan ma’noni anglatadi.', coins: 18, xp: 30,
  },
  {
    id: 'ex-7', type: 'quiz', category: 'Lug‘at', level: 'Yuqori', title: 'Superlative',
    question: 'This is the ___ book I have ever read.', options: ['good', 'better', 'best', 'well'], answer: 2,
    explanation: 'Eng yuqori daraja uchun the + best ishlatiladi.', coins: 12, xp: 24,
  },
  {
    id: 'ex-8', type: 'listening', category: 'Listening', level: 'Yuqori', title: 'Kitchen duty',
    audioText: 'Linda asked her brother to clean the kitchen after dinner.',
    question: 'Who should clean the kitchen?', options: ['Linda', 'Her brother', 'Her mother', 'The teacher'], answer: 1,
    explanation: 'Linda akasidan oshxonani tozalashni so‘ragan.', coins: 18, xp: 30,
  },
  {
    id: 'ex-9', type: 'reading', category: 'Reading', level: 'Boshlang‘ich', title: 'A morning in the park',
    passage: 'Every morning Ali goes to the park. He reads a newspaper on a bench. His friend Sara arrives at eight and they drink tea together.',
    question: 'Where does Ali read a newspaper?', options: ['At home', 'In the park', 'At school', 'In a library'], answer: 1,
    explanation: 'Matnda “goes to the park” va “reads a newspaper on a bench” deyilgan.', coins: 14, xp: 24,
  },
  {
    id: 'ex-10', type: 'reading', category: 'Reading', level: 'O‘rta', title: 'The new laptop',
    passage: 'Maria needed a new laptop for her studies. On Saturday she went to a shop and bought a white one. It was not cheap, but she was very happy.',
    question: 'What colour was the laptop?', options: ['Black', 'Blue', 'White', 'Red'], answer: 2,
    explanation: 'Matnda “bought a white one” deyilgan.', coins: 14, xp: 24,
  },
]

const grammarTemplates = [
  { title: 'To be', question: 'She ___ a doctor.', options: ['am', 'is', 'are', 'be'], answer: 1, explanation: 'She uchun to be fe’li “is” shaklida keladi.' },
  { title: 'Past Simple', question: 'They ___ to the market yesterday.', options: ['go', 'goes', 'went', 'going'], answer: 2, explanation: 'Yesterday bilan Past Simple ishlatiladi: went.' },
  { title: 'Articles', question: 'I have ___ apple in my bag.', options: ['a', 'an', 'the', '—'], answer: 1, explanation: 'Unli tovush bilan boshlangan so‘z oldida “an” keladi.' },
  { title: 'Present Perfect', question: 'We have ___ this film twice.', options: ['see', 'saw', 'seen', 'seeing'], answer: 2, explanation: 'Have dan keyin o‘tgan zamon chorakligi “seen” ishlatiladi.' },
  { title: 'Prepositions', question: 'The book is ___ the table.', options: ['on', 'in', 'at', 'by'], answer: 0, explanation: 'Yuzada joylashgan narsa uchun “on” ishlatiladi.' },
  { title: 'Plurals', question: 'There are three ___ in the room.', options: ['child', 'childs', 'children', 'childrens'], answer: 2, explanation: 'Child so‘zining ko‘plik shakli children.' },
  { title: 'Future', question: 'I ___ visit my grandmother tomorrow.', options: ['will', 'did', 'was', 'am'], answer: 0, explanation: 'Kelasi vaqt uchun “will + fe’l” ishlatiladi.' },
  { title: 'Comparatives', question: 'This box is ___ than that one.', options: ['heavy', 'heavier', 'heaviest', 'more heavy'], answer: 1, explanation: 'Ikki narsani solishtirishda comparativ shakl kerak.' },
  { title: 'Pronouns', question: '___ name is Anna.', options: ['I', 'My', 'Me', 'Mine'], answer: 1, explanation: 'Egalik olmoshi sifatida “my” ishlatiladi.' },
  { title: 'Negatives', question: 'He ___ like coffee.', options: ['don’t', 'doesn’t', 'isn’t', 'not'], answer: 1, explanation: 'Uchinchi shaxs uchun inkorda “doesn’t” ishlatiladi.' },
  { title: 'Modal verbs', question: 'You ___ wear a seatbelt.', options: ['must', 'must to', 'have', 'should to'], answer: 0, explanation: 'Majburiyat uchun “must + fe’l” ishlatiladi.' },
  { title: 'Word order', question: '___ you help me, please?', options: ['Can', 'Do can', 'Are can', 'Can do'], answer: 0, explanation: 'So‘rov gapni modal fe’l bilan boshlash mumkin: “Can you…”.' },
]

const people = ['Anna', 'Tom', 'Linda', 'John', 'Maria', 'Jack', 'Sara', 'Peter', 'Emma', 'Ali']
const places = ['library', 'school', 'park', 'hospital', 'office', 'market', 'station', 'museum']
const things = ['a blue bag', 'a black hat', 'a new laptop', 'an old book', 'a red bicycle', 'a white phone']
const actions = ['reads a book', 'drinks coffee', 'writes an email', 'walks in the park', 'plays tennis']

function pickOptions(correct, pool, position) {
  const others = pool.filter((item) => item !== correct)
  const start = position % others.length
  const list = [...others.slice(start), ...others.slice(0, start)]
  list.splice(position % 4, 0, correct)
  return list.slice(0, 4)
}

const generatedExercises = []
for (let index = 1; index <= 1212; index += 1) {
  const person = people[index % people.length]
  const place = places[index % places.length]
  const thing = things[index % things.length]
  const action = actions[index % actions.length]
  const level = index % 3 === 0 ? 'Yuqori' : index % 3 === 1 ? 'Boshlang‘ich' : 'O‘rta'
  const position = index % 4
  if (index % 3 === 0) {
    const template = grammarTemplates[index % grammarTemplates.length]
    generatedExercises.push({
      id: `ex-g-${index}`, type: 'quiz', category: 'Grammatika', level, title: `${template.title} · ${index}`,
      question: template.question, options: template.options, answer: template.answer, explanation: template.explanation,
      coins: 10 + (index % 5), xp: 20 + (index % 6) * 2,
    })
  } else if (index % 3 === 1) {
    const options = pickOptions(`In a ${place}`, ['In a library', 'In a school', 'In a park', 'In a hospital', 'In an office', 'In a market'], position)
    generatedExercises.push({
      id: `ex-g-${index}`, type: 'listening', category: 'Listening', level, title: `Where does ${person} work? · ${index}`,
      audioText: `Hello! I am ${person}. I work in a ${place}. Every morning I ${action}.`,
      question: `Where does ${person} work?`, options, answer: options.indexOf(`In a ${place}`),
      explanation: `Matnda “I work in a ${place}” deyilgan.`, coins: 14 + (index % 5), xp: 24 + (index % 6) * 2,
    })
  } else {
    const options = pickOptions(thing, things, position)
    generatedExercises.push({
      id: `ex-g-${index}`, type: 'reading', category: 'Reading', level, title: `What did ${person} buy? · ${index}`,
      passage: `${person} lives near a ${place}. Every morning ${person} ${action}. Yesterday ${person} went to a shop and bought ${thing}. The day was nice.`,
      question: `What did ${person} buy yesterday?`, options, answer: options.indexOf(thing),
      explanation: `Matnda “bought ${thing}” deyilgan.`, coins: 14 + (index % 5), xp: 24 + (index % 6) * 2,
    })
  }
}

export const exercises = [...baseExercises, ...generatedExercises]

export const rewards = [
  { id: 'rw-mug', name: 'Krujka', cost: 150, icon: 'Coffee', color: 'amber' },
  { id: 'rw-book', name: 'Kitob', cost: 300, icon: 'BookOpen', color: 'green' },
  { id: 'rw-head', name: 'Quloqchin', cost: 800, icon: 'Headphones', color: 'indigo' },
  { id: 'rw-p9', name: 'P9 telefon', cost: 2500, icon: 'Smartphone', color: 'blue' },
  { id: 'rw-phone', name: 'Telefon', cost: 3500, icon: 'Phone', color: 'blue' },
  { id: 'rw-tablet', name: 'Planshet', cost: 5000, icon: 'Tablet', color: 'rose' },
  { id: 'rw-laptop', name: 'Noutbuk', cost: 12000, icon: 'Laptop', color: 'indigo' },
  { id: 'rw-car', name: 'Mashina', cost: 50000, icon: 'Car', color: 'amber' },
  { id: 'rw-star', name: 'Oltin yulduz nishoni', cost: 80, icon: 'Star', color: 'amber' },
  { id: 'rw-fire', name: 'Faol o‘quvchi nishoni', cost: 120, icon: 'Flame', color: 'rose' },
  { id: 'rw-cup', name: 'Chempion kubogi', cost: 200, icon: 'Trophy', color: 'indigo' },
  { id: 'rw-cert', name: 'Mashqlar sertifikati', cost: 300, icon: 'Award', color: 'green' },
]

export function emptyWallet() {
  return { coins: 0, xp: 0, streak: 0, lastClaim: null, completed: {}, badges: [] }
}

export function timeAgo(iso) {
  if (!iso) return ''
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 1) return 'hozir'
  if (minutes < 60) return `${minutes} daqiqa oldin`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} soat oldin`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} kun oldin`
  return formatDate(dateKey(new Date(iso)))
}

export function createSeedState() {
  const students = rawStudents.map(([name, phone, email, course, group, status, username, password, startDate, notes], index) => ({
    id: `st-${index + 1}`,
    name,
    phone,
    email,
    course,
    group,
    status,
    username,
    password,
    startDate,
    notes,
    color: colors[index],
  }))

  for (let index = students.length; index < STUDENT_COUNT; index += 1) {
    const i = index - rawStudents.length
    const course = courses[i % courses.length]
    students.push({
      id: `st-${index + 1}`,
      name: `${lastNames[i % lastNames.length]} ${firstNames[(i * 7 + 3) % firstNames.length]}`,
      phone: `+99890${String(200000000 + index)}`,
      email: `student${index + 1}@example.com`,
      course,
      group: `${course.slice(0, 2).toUpperCase()}-${String(1 + (i % 18)).padStart(2, '0')}`,
      status: i % 37 === 0 ? 'graduated' : i % 19 === 0 ? 'frozen' : 'active',
      username: `student${index + 1}`,
      password: '123456',
      startDate: addDays(-(30 + (i % 700))),
      notes: '',
      color: colors[index % colors.length],
    })
  }

  const users = [
    { id: 'admin', username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
    ...students.map((s) => ({ id: `us-${s.id}`, username: s.username, password: s.password, role: 'student', name: s.name, studentId: s.id })),
  ]

  const attendance = []
  for (let day = 7; day >= 1; day -= 1) {
    const key = addDays(-day)
    const weekday = new Date(`${key}T12:00:00`).getDay()
    if (weekday === 0) continue
    students.forEach((student, si) => {
      const roll = (day * 3 + si * 5) % 11
      if (roll === 0) return
      attendance.push({
        id: uid(),
        studentId: student.id,
        date: key,
        status: roll === 4 ? 'late' : 'present',
        checkIn: roll === 4 ? '09:18' : `08:${pad(50 + (si % 9))}`,
        checkOut: roll === 2 ? null : `17:${pad(10 + ((si * 3) % 40))}`,
      })
    })
  }

  const today = dateKey()
  const todayStates = ['present', 'present', 'late', 'present', 'present', 'present', null, null]
  students.forEach((student, si) => {
    const status = si < todayStates.length ? todayStates[si] : si % 11 === 0 ? null : si % 17 === 0 ? 'late' : 'present'
    if (!status) return
    attendance.push({
      id: uid(),
      studentId: student.id,
      date: today,
      status,
      checkIn: status === 'late' ? '09:21' : `08:${pad(40 + (si % 18))}`,
      checkOut: si < 3 || si % 3 === 0 ? '17:15' : null,
    })
  })

  const payments = []
  const months = [addMonths(-2), addMonths(-1), addMonths(0)]
  students.forEach((student, si) => {
    months.forEach((month, mi) => {
      const amount = prices[student.course] || 450000
      const roll = (si * 2 + mi * 3) % 7
      const status = roll === 0 ? 'partial' : roll === 3 || roll === 5 ? 'unpaid' : 'paid'
      payments.push({
        id: uid(),
        studentId: student.id,
        month,
        amount,
        paidAmount: status === 'paid' ? amount : status === 'partial' ? Math.round(amount / 2) : 0,
        status,
        dueDate: `${month}-10`,
        paidAt: status === 'paid' ? `${month}-08` : null,
        method: status === 'unpaid' ? '' : ['Naqd', 'Karta', 'O‘tkazma'][(si + mi) % 3],
      })
    })
  })

  const debtorCount = new Set(payments.filter((item) => item.paidAmount < item.amount).map((item) => item.studentId)).size
  const createdAt = new Date().toISOString()
  const earlier = new Date(Date.now() - 3 * 3600000).toISOString()

  const messages = [
    {
      id: uid(), from: 'admin', fromName: 'Administrator', toStudentId: 'st-1',
      kind: 'debt', body: 'Assalomu alaykum, Malika! Qarzdorligingiz bor. To‘lovni har oyning 10-kunigacha amalga oshirishingizni so‘raymiz.',
      createdAt: earlier, status: 'sent', studentIds: ['st-1'],
    },
    {
      id: uid(), from: 'student', fromName: 'Azizova Malika', studentId: 'st-1',
      kind: 'request', body: 'Assalomu alaykum! To‘lov muddatini 5 kunga uzaytirib berishni so‘rayman.',
      createdAt: earlier, status: 'pending', studentIds: [],
    },
  ]

  const notifications = [
    {
      id: uid(), audience: 'admin', type: 'debt', title: 'Qarzdorlik eslatmasi',
      body: `${debtorCount} ta o‘quvchi to‘lovni tugatmagan. Ularga eslatish xabari yuborishingiz mumkin.`,
      createdAt, read: false,
    },
    {
      id: uid(), audience: 'admin', type: 'request', title: 'Yangi so‘rov',
      body: 'Azizova Malika to‘lov muddatini uzaytirishni so‘radi.', createdAt: earlier, read: false, messageId: messages[1].id,
    },
    {
      id: uid(), audience: 'admin', type: 'system', title: 'Tizimga xush kelibsiz',
      body: 'Davomat, to‘lovlar va xabarlarni boshqaruv panelida boshqaring.', createdAt, read: true,
    },
    {
      id: uid(), audience: 'st-1', type: 'message', title: 'Administratordan xabar',
      body: messages[0].body, createdAt: earlier, read: false, messageId: messages[0].id,
    },
    {
      id: uid(), audience: 'st-1', type: 'reward', title: 'Yangi mashq tayyor',
      body: 'Listening mashqlarini bajarib, tanga va tajriba yig‘ing.', createdAt, read: false,
    },
    {
      id: uid(), audience: 'st-1', type: 'system', title: 'Shaxsiy kabinet',
      body: 'Davomat va to‘lov ma’lumotlaringizni shu yerda ko‘rasiz.', createdAt, read: true,
    },
  ]

  const wallets = Object.fromEntries(
    students.map((student, si) => {
      const wallet = emptyWallet()
      if (si < 6) {
        return [student.id, {
          ...wallet,
          coins: [120, 86, 64, 45, 30, 18][si],
          xp: [240, 170, 128, 90, 60, 36][si],
          streak: [3, 2, 2, 1, 1, 0][si],
          lastClaim: si === 0 ? dateKey() : null,
          completed: si === 0 ? { 'ex-1': createdAt, 'ex-3': createdAt } : si === 1 ? { 'ex-1': createdAt } : {},
        }]
      }
      return [student.id, wallet]
    }),
  )

  return {
    students,
    users,
    attendance,
    payments,
    notifications,
    messages,
    wallets,
    settings: { ...defaultSettings },
  }
}
