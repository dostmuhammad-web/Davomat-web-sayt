import { Component } from 'react'

const STATE_KEY = 'bilimvatan-crm-state-v1'
const USER_KEY = 'bilimvatan-crm-user-v1'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  resetData = () => {
    try {
      localStorage.removeItem(STATE_KEY)
      localStorage.removeItem(USER_KEY)
    } catch {}
    window.location.reload()
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="error-page">
        <div className="card error-card">
          <h2>Sahifa yuklanmadi</h2>
          <p>Kutilmagan xatolik yuz berdi. Sahifani qayta yuklang yoki saqlangan ma’lumotlarni tiklang.</p>
          <div className="error-actions">
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Qayta yuklash</button>
            <button type="button" className="btn btn-outline" onClick={this.resetData}>Ma’lumotlarni tiklash</button>
          </div>
        </div>
      </div>
    )
  }
}
