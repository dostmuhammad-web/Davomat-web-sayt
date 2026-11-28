import { useState } from 'react'
import { Check, Coins, Database, Download, MessageSquare, Palette, RotateCcw, School, Settings2, Wallet } from 'lucide-react'
import Modal from '../components/Modal'
import { useApp } from '../store'

const weekDays = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
const accents = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6']

export default function Settings() {
  const app = useApp()
  const { settings, students, payments, attendance, users, notifications, messages, wallets, updateSettings, resetDemo } = app
  const [draft, setDraft] = useState(settings)
  const [saved, setSaved] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const set = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }))

  const save = () => {
    updateSettings(draft)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const toggleDay = (day) => {
    set('lessonDays', draft.lessonDays.includes(day) ? draft.lessonDays.filter((item) => item !== day) : [...draft.lessonDays, day])
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ students, payments, attendance, users, notifications, messages, wallets, settings })], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'crm-ma-lumotlar.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h2>Tizim sozlamalari</h2>
          <p>Tashkilot, kurs, to‘lov va interfeys parametrlari</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={save}>
          {saved ? <><Check size={17} /> Saqlandi</> : <>Saqlash</>}
        </button>
      </div>

      <div className="settings-grid">
        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon indigo"><School size={19} /></div><div><h3>Tashkilot ma’lumotlari</h3><p>Tizimda ko‘rinadigan nom va aloqa</p></div></div>
          <div className="form-grid">
            <label className="field form-full"><span>Tashkilot nomi</span><input value={draft.academyName} onChange={(event) => set('academyName', event.target.value)} /></label>
            <label className="field form-full"><span>Manzil</span><input value={draft.address} onChange={(event) => set('address', event.target.value)} /></label>
            <label className="field"><span>Telefon</span><input value={draft.phone} onChange={(event) => set('phone', event.target.value)} /></label>
            <label className="field"><span>O‘quv yili</span><input value={draft.academicYear} onChange={(event) => set('academicYear', event.target.value)} /></label>
          </div>
        </section>

        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon green"><Wallet size={19} /></div><div><h3>Kurs va to‘lov</h3><p>Kurs narxi va to‘lov qoidalari</p></div></div>
          <div className="form-grid">
            <label className="field"><span>Kurs narxi</span><input type="number" min="0" value={draft.coursePrice} onChange={(event) => set('coursePrice', Number(event.target.value))} /></label>
            <label className="field"><span>Valyuta</span><select value={draft.currency} onChange={(event) => set('currency', event.target.value)}><option value="so'm">so‘m</option><option value="USD">USD</option><option value="UZS">UZS</option></select></label>
            <label className="field"><span>Oylik to‘lov kuni</span><input type="number" min="1" max="28" value={draft.paymentDay} onChange={(event) => set('paymentDay', Number(event.target.value))} /></label>
          </div>
          <div className="setting-note">Yangi to‘lov yozuvlari uchun standart summa sifatida kurs narxi ishlatiladi.</div>
        </section>

        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon blue"><Settings2 size={19} /></div><div><h3>Dars jadvali</h3><p>Davomat uchun ish kunlari va vaqt</p></div></div>
          <div className="day-picker">
            {weekDays.map((day) => (
              <button type="button" key={day} className={`day-chip ${draft.lessonDays.includes(day) ? 'day-on' : ''}`} onClick={() => toggleDay(day)}>{day}</button>
            ))}
          </div>
          <div className="form-grid">
            <label className="field"><span>Dars boshlanish vaqti</span><input type="time" value={draft.lessonStart} onChange={(event) => set('lessonStart', event.target.value)} /></label>
            <label className="field"><span>Qarzdorlik bildirishnomasi</span><select value={draft.reminders ? 'yes' : 'no'} onChange={(event) => set('reminders', event.target.value === 'yes')}><option value="yes">Yoqilgan</option><option value="no">O‘chirilgan</option></select></label>
          </div>
        </section>

        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon amber"><MessageSquare size={19} /></div><div><h3>Xabarlar va mukofotlar</h3><p>Ruxsat tartibi va o‘quvchi tangalari</p></div></div>
          <div className="form-grid">
            <label className="field"><span>Xabar yuborish uchun ruxsat</span><select value={draft.requireApproval ? 'yes' : 'no'} onChange={(event) => set('requireApproval', event.target.value === 'yes')}><option value="yes">Har doim so‘rash</option><option value="no">Ruxsat so‘ramaslik</option></select></label>
            <label className="field"><span>Kunlik tanga mukofoti</span><input type="number" min="0" value={draft.dailyBonus} onChange={(event) => set('dailyBonus', Number(event.target.value))} /></label>
          </div>
          <div className="setting-note"><Coins size={13} /> Yoqilganda administrator yuborgan xabarlar avval bildirishnomada tasdiqlanadi, keyin o‘quvchilarga yetkaziladi.</div>
        </section>

        <section className="card settings-card">
          <div className="settings-head"><div className="settings-icon rose"><Palette size={19} /></div><div><h3>Interfeys rangi</h3><p>Tizimning asosiy rangi</p></div></div>
          <div className="color-picker">
            {accents.map((color) => (
              <button type="button" key={color} className={`color-dot ${draft.accent === color ? 'color-active' : ''}`} style={{ background: color }} onClick={() => set('accent', color)} aria-label={color}>
                {draft.accent === color && <Check size={16} />}
              </button>
            ))}
          </div>
          <div className="setting-note">Tanlangan rang saqlangandan keyin butun tizimga qo‘llaniladi.</div>
        </section>

        <section className="card settings-card settings-wide">
          <div className="settings-head"><div className="settings-icon amber"><Database size={19} /></div><div><h3>Ma’lumotlar boshqaruvi</h3><p>Zaxira nusxasi va demo ma’lumotlar</p></div></div>
          <div className="data-actions">
            <div className="data-stat"><strong>{students.length.toLocaleString('uz-UZ')}</strong><span>o‘quvchi</span></div>
            <div className="data-stat"><strong>{payments.length.toLocaleString('uz-UZ')}</strong><span>to‘lov</span></div>
            <div className="data-stat"><strong>{attendance.length.toLocaleString('uz-UZ')}</strong><span>davomat yozuvi</span></div>
            <div className="data-stat"><strong>{users.length.toLocaleString('uz-UZ')}</strong><span>hisob</span></div>
            <div className="data-buttons">
              <button type="button" className="btn btn-outline" onClick={exportData}><Download size={16} /> Eksport qilish</button>
              <button type="button" className="btn btn-danger-soft" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> Demoni tiklash</button>
            </div>
          </div>
        </section>
      </div>

      {confirmReset && (
        <Modal title="Demo ma’lumotlarini tiklash" onClose={() => setConfirmReset(false)}
          footer={<><button type="button" className="btn btn-outline" onClick={() => setConfirmReset(false)}>Bekor qilish</button><button type="button" className="btn btn-danger" onClick={() => { resetDemo(); setConfirmReset(false) }}>Tiklash</button></>}>
          <p>Barcha o‘zgartirishlar o‘chirilib, {students.length} o‘quvchilik dastlabki holat qayta yaratiladi. Siz tizimdan chiqasiz.</p>
        </Modal>
      )}
    </div>
  )
}
