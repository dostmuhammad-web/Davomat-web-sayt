import { useState } from 'react'
import { ArrowRight, CalendarCheck, Eye, EyeOff, GraduationCap, LockKeyhole, ShieldCheck, UserRound, Wallet } from 'lucide-react'
import { useApp } from '../store'
import { STUDENT_COUNT } from '../data'

export default function Login() {
  const { login, settings } = useApp()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    const result = login(username, password)
    if (!result.ok) setError(result.message)
  }

  const fillDemo = (loginValue, passwordValue) => {
    setUsername(loginValue)
    setPassword(passwordValue)
    setError('')
  }

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="login-brand-top">
          <div className="login-logo"><GraduationCap size={24} /></div>
          <span>{settings.academyName}</span>
        </div>
        <div className="login-brand-body">
          <span className="login-kicker">O‘QUVCHILAR BOSHQARUV TIZIMI</span>
          <h1>Hamma narsa<br />bitta tizimda.</h1>
          <p>Davomat, to‘lovlar, qarzdorlik va o‘quvchilar haqida to‘liq ma’lumot — bir joyda.</p>
          <div className="login-features">
            <div><CalendarCheck size={20} /><span>Keldi / ketdi davomati</span></div>
            <div><Wallet size={20} /><span>To‘lov va qarzdorlik nazorati</span></div>
            <div><ShieldCheck size={20} /><span>Admin va o‘quvchi profillari</span></div>
          </div>
        </div>
        <div className="login-brand-foot">{STUDENT_COUNT}+ o‘quvchi · Real vaqt hisobotlari</div>
      </div>

      <div className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="login-form-head">
            <h2>Tizimga kirish</h2>
            <p>Hisobingiz bilan kabinetga o‘ting</p>
          </div>

          <label className="field">
            <span>Login</span>
            <div className="input-icon">
              <UserRound size={17} />
              <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Login yoki telefon" autoComplete="username" />
            </div>
          </label>

          <label className="field">
            <span>Parol</span>
            <div className="input-icon">
              <LockKeyhole size={17} />
              <input
                type={visible ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Parol"
                autoComplete="current-password"
              />
              <button type="button" className="input-action" onClick={() => setVisible((value) => !value)} aria-label="Parolni ko‘rsatish">
                {visible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-full">
            Kirish <ArrowRight size={17} />
          </button>

          <div className="login-demo">
            <span>Demo hisoblar</span>
            <button type="button" onClick={() => fillDemo('admin', 'admin123')}>
              <ShieldCheck size={15} /> Admin sifatida kirish
            </button>
            <button type="button" onClick={() => fillDemo('malika', '123456')}>
              <UserRound size={15} /> O‘quvchi sifatida kirish
            </button>
            <small>O‘quvchilar: <b>student1</b> … <b>student1000</b> / parol <b>123456</b></small>
          </div>
        </form>
      </div>
    </div>
  )
}
