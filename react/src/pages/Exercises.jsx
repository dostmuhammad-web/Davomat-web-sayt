import { useEffect, useMemo, useState } from 'react'
import {
  Award, BookOpen, Car, Check, CheckCircle2, Coffee, Coins, Flame, Gift, Headphones,
  Laptop, Phone, Play, RotateCcw, Smartphone, Sparkles, Star, Tablet, Trophy, Volume2, X,
} from 'lucide-react'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import Pagination from '../components/Pagination'
import { useApp } from '../store'
import { dateKey, exercises, rewards, timeAgo } from '../data'

const rewardIcons = { Star, Flame, Trophy, Award, Coffee, BookOpen, Headphones, Smartphone, Phone, Tablet, Laptop, Car }
const emptyWallet = { coins: 0, xp: 0, streak: 0, lastClaim: null, completed: {}, badges: [] }

function speak(text, rate) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  window.speechSynthesis.speak(utterance)
  return utterance
}

export default function Exercises() {
  const { user, students, wallets, settings, completeExercise, claimDaily, buyReward } = useApp()
  const studentId = user.studentId
  const wallet = wallets[studentId] || emptyWallet
  const completed = wallet.completed || emptyWallet.completed
  const badges = wallet.badges || []
  const [tab, setTab] = useState('quiz')
  const [page, setPage] = useState(1)
  const [active, setActive] = useState(null)
  const [choice, setChoice] = useState(null)
  const [rate, setRate] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState(null)

  const level = Math.floor((wallet.xp || 0) / 100) + 1
  const levelProgress = (wallet.xp || 0) % 100
  const claimedToday = wallet.lastClaim === dateKey()

  const results = useMemo(
    () => Object.entries(completed).map(([id, at]) => ({ exercise: exercises.find((item) => item.id === id), at })).filter((item) => item.exercise).sort((a, b) => b.at.localeCompare(a.at)),
    [completed],
  )

  const rating = useMemo(
    () => students.filter((student) => wallets[student.id]?.coins || wallets[student.id]?.xp)
      .map((student) => ({ student, wallet: wallets[student.id] }))
      .sort((a, b) => (b.wallet.coins + b.wallet.xp) - (a.wallet.coins + a.wallet.xp))
      .slice(0, 12),
    [students, wallets],
  )

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  const openExercise = (exercise) => {
    setActive(exercise)
    setChoice(null)
    setNotice(null)
    setPlaying(false)
  }

  const closeExercise = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    setActive(null)
    setChoice(null)
    setPlaying(false)
  }

  const playAudio = () => {
    if (!active?.audioText) return
    const utterance = speak(active.audioText, rate)
    if (!utterance) {
      setNotice({ type: 'error', text: 'Brauzer ovoz chiqarishni qo‘llab-quvvatlamaydi. Matn javobdan keyin ko‘rinadi.' })
      return
    }
    setPlaying(true)
    utterance.onend = () => setPlaying(false)
    utterance.onerror = () => setPlaying(false)
  }

  const answer = (index) => {
    if (choice !== null) return
    setChoice(index)
    if (index !== active.answer) return
    const result = completeExercise(studentId, active)
    setNotice(result.ok
      ? { type: 'success', text: `To‘g‘ri! +${result.coins} tanga va +${result.xp} XP olginiz.` }
      : { type: 'error', text: result.message })
  }

  const claim = () => {
    const result = claimDaily(studentId)
    setNotice(result.ok
      ? { type: 'success', text: `Kunlik mukofot olindi: +${result.coins} tanga.` }
      : { type: 'error', text: result.message })
  }

  const purchase = (reward) => {
    const result = buyReward(studentId, reward)
    setNotice(result.ok
      ? { type: 'success', text: `${reward.name} qo‘shildi.` }
      : { type: 'error', text: result.message })
  }

  const pageSize = 12
  const changeTab = (value) => { setTab(value); setPage(1) }
  const filtered = exercises.filter((item) => item.type === (tab === 'quiz' ? 'quiz' : tab === 'listening' ? 'listening' : 'reading'))
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><h2>Mashqlar va listening</h2><p>Vazifalarni bajaring, tanga va tajriba yig‘ing</p></div>
        <div className="heading-actions">
          <span className="coin-pill"><Coins size={17} /> {wallet.coins || 0} tanga</span>
          <span className="count-pill">{level}-daraja</span>
        </div>
      </div>

      {notice && <div className={`form-message ${notice.type}`}>{notice.text}</div>}

      <div className="stats-grid stats-grid-4">
        <div className="mini-stat"><Coins size={19} className="text-amber" /><div><span>Tangalar</span><strong>{wallet.coins || 0}</strong></div></div>
        <div className="mini-stat"><Sparkles size={19} className="text-indigo" /><div><span>Tajriba (XP)</span><strong>{wallet.xp || 0}</strong></div></div>
        <div className="mini-stat"><CheckCircle2 size={19} className="text-green" /><div><span>Bajarilgan mashqlar</span><strong>{results.length} / {exercises.length}</strong></div></div>
        <div className="mini-stat"><Flame size={19} className="text-rose" /><div><span>Ketma-ket kunlar</span><strong>{wallet.streak || 0}</strong></div></div>
      </div>

      <div className="level-strip">
        <div className="level-bar"><span style={{ width: `${levelProgress}%` }} /></div>
        <span>{levelProgress} / 100 XP · keyingi darajagacha {100 - levelProgress} XP</span>
      </div>

      <section className="card daily-card">
        <div className="daily-icon"><Gift size={22} /></div>
        <div className="daily-info"><strong>Kunlik mukofot</strong><p>Har kuni kirib, qo‘shimcha tanga oling. Ketma-ketlik ko‘p bo‘lsa, mukofot ham ko‘p.</p></div>
        <button type="button" className="btn btn-primary" disabled={claimedToday} onClick={claim}>
          {claimedToday ? <><Check size={16} /> Bugun olingdi</> : <><Coins size={16} /> Olish (+{(settings.dailyBonus || 20) + 2})</>}
        </button>
      </section>

      <div className="tabs-row tabs-standalone">
        <div className="tabs">
          <button type="button" className={tab === 'quiz' ? 'tab-active' : ''} onClick={() => setTab('quiz')}>Mashqlar <span>{exercises.filter((item) => item.type === 'quiz').length}</span></button>
          <button type="button" className={tab === 'listening' ? 'tab-active' : ''} onClick={() => setTab('listening')}>Listening <span>{exercises.filter((item) => item.type === 'listening').length}</span></button>
          <button type="button" className={tab === 'results' ? 'tab-active' : ''} onClick={() => setTab('results')}>Natijalar <span>{results.length}</span></button>
          <button type="button" className={tab === 'rating' ? 'tab-active' : ''} onClick={() => setTab('rating')}>Reyting</button>
          <button type="button" className={tab === 'shop' ? 'tab-active' : ''} onClick={() => setTab('shop')}>Do‘kon</button>
        </div>
      </div>

      {(tab === 'quiz' || tab === 'listening') && (
        <div className="exercise-grid">
          {filtered.map((exercise, index) => {
            const done = Boolean(completed[exercise.id])
            const Icon = exercise.type === 'listening' ? Headphones : Sparkles
            return (
              <section className="card exercise-card" key={exercise.id}>
                <div className="exercise-top">
                  <div className={`exercise-icon ${exercise.type === 'listening' ? 'blue' : 'indigo'}`}><Icon size={20} /></div>
                  <span className="exercise-level">{exercise.level}</span>
                </div>
                <h3>{exercise.title}</h3>
                <p>{exercise.category} · {exercise.type === 'listening' ? 'Tinglash va javob berish' : 'Test savoli'}</p>
                <div className="exercise-meta">
                  <span className="coin-pill"><Coins size={15} /> +{exercise.coins}</span>
                  <span className="xp-pill">+{exercise.xp} XP</span>
                  {done && <span className="badge badge-green"><Check size={12} /> Bajarilgan</span>}
                </div>
                <button type="button" className={`btn ${done ? 'btn-outline' : 'btn-primary'} btn-full`} onClick={() => openExercise(exercise)}>
                  {done ? <><RotateCcw size={16} /> Qayta ko‘rish</> : <><Play size={16} /> Boshlash</>}
                </button>
                <span className="exercise-number">#{String(index + 1).padStart(2, '0')}</span>
              </section>
            )
          })}
        </div>
      )}

      {tab === 'results' && (
        <section className="card">
          <div className="card-head"><div><h3>Mashq natijalari</h3><p>Bajarilgan vazifalar va olingan mukofotlar</p></div></div>
          {results.length === 0 ? (
            <div className="empty-state"><Award size={30} /><p>Hali mashq bajarilmagan</p></div>
          ) : (
            <div className="mini-list">
              {results.map(({ exercise, at }) => (
                <div className="mini-row" key={exercise.id}>
                  <div className="mini-info"><strong>{exercise.title}</strong><span>{exercise.category} · {timeAgo(at)}</span></div>
                  <span className="coin-pill"><Coins size={14} /> +{exercise.coins}</span>
                  <span className="xp-pill">+{exercise.xp} XP</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'rating' && (
        <section className="card">
          <div className="card-head"><div><h3>O‘quvchilar reytingi</h3><p>Tanga va tajriba bo‘yicha eng faol o‘quvchilar</p></div><Trophy size={18} className="text-amber" /></div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>O‘quvchi</th><th>Tanga</th><th>XP</th></tr></thead>
              <tbody>
                {rating.map((item, index) => (
                  <tr key={item.student.id} className={item.student.id === studentId ? 'rating-me' : ''}>
                    <td><strong className="cell-main">{index + 1}</strong></td>
                    <td><div className="person-cell"><Avatar name={item.student.name} color={item.student.color} size={32} /><div><strong>{item.student.name}</strong><span>{item.student.group}</span></div></div></td>
                    <td className="mono">{item.wallet.coins || 0}</td>
                    <td className="mono">{item.wallet.xp || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'shop' && (
        <div className="exercise-grid">
          {rewards.map((reward) => {
            const Icon = rewardIcons[reward.icon] || Gift
            const owned = badges.includes(reward.id)
            return (
              <section className="card exercise-card" key={reward.id}>
                <div className="exercise-top">
                  <div className={`exercise-icon ${reward.color === 'amber' ? 'amber' : reward.color}`}><Icon size={20} /></div>
                  {owned && <span className="badge badge-green"><Check size={12} /> Olingan</span>}
                </div>
                <h3>{reward.name}</h3>
                <p>Nishonlar profilingizda saqlanadi</p>
                <div className="exercise-meta"><span className="coin-pill"><Coins size={15} /> {reward.cost}</span></div>
                <button type="button" className={`btn ${owned ? 'btn-outline' : 'btn-primary'} btn-full`} disabled={owned} onClick={() => purchase(reward)}>
                  {owned ? 'Sizda bor' : 'Sotib olish'}
                </button>
              </section>
            )
          })}
        </div>
      )}

      {active && (
        <Modal title={active.title} subtitle={`${active.category} · ${active.level}`} wide onClose={closeExercise}>
          {notice && <div className={`form-message ${notice.type}`}>{notice.text}</div>}
          {active.type === 'listening' && (
            <div className="audio-box">
              <button type="button" className="audio-play" onClick={playAudio} aria-label="Tinglash">
                {playing ? <Volume2 size={22} /> : <Play size={22} />}
              </button>
              <div className="audio-info"><strong>{playing ? 'Tinglanmoqda…' : 'Matnni tinglang'}</strong><span>Audio matn 2 marta eshitiladi</span></div>
              <select className="select" value={rate} onChange={(event) => { setRate(Number(event.target.value)); window.speechSynthesis?.cancel(); setPlaying(false) }} aria-label="Tinglash tezligi">
                <option value="0.8">0.8x</option>
                <option value="1">1x</option>
                <option value="1.2">1.2x</option>
              </select>
            </div>
          )}
          <div className="question-box">
            <span className="question-label">Savol</span>
            <h4>{active.question}</h4>
            <div className="options-grid">
              {active.options.map((option, index) => {
                const selected = choice === index
                const correct = index === active.answer
                const className = choice === null ? '' : correct ? 'option-correct' : selected ? 'option-wrong' : ''
                return (
                  <button type="button" key={option} className={`option-btn ${className}`} disabled={choice !== null} onClick={() => answer(index)}>
                    <span>{String.fromCharCode(65 + index)}</span>{option}
                    {choice !== null && correct && <Check size={15} />}
                    {selected && !correct && <X size={15} />}
                  </button>
                )
              })}
            </div>
          </div>
          {choice !== null && (
            <div className={`answer-note ${choice === active.answer ? 'success' : 'error'}`}>
              <strong>{choice === active.answer ? 'To‘g‘ri javob!' : `To‘g‘ri javob: ${active.options[active.answer]}`}</strong>
              <p>{active.explanation}</p>
              {active.type === 'listening' && <p className="transcript">Matn: {active.audioText}</p>}
            </div>
          )}
          <div className="modal-foot modal-foot-inline">
            <button type="button" className="btn btn-outline" onClick={closeExercise}>Yopish</button>
            {choice !== null && <button type="button" className="btn btn-soft" onClick={() => { setChoice(null); setNotice(null) }}><RotateCcw size={15} /> Qayta javob berish</button>}
          </div>
        </Modal>
      )}
    </div>
  )
}
