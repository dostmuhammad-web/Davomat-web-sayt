export function StudentStatusBadge({ status }) {
  const map = {
    active: ['Faol', 'badge-green'],
    frozen: ['Muzlatilgan', 'badge-amber'],
    graduated: ['Bitirgan', 'badge-blue'],
  }
  const [label, className] = map[status] || map.active
  return <span className={`badge ${className}`}>{label}</span>
}

export function PaymentBadge({ status }) {
  const map = {
    paid: ['Berildi', 'badge-green'],
    unpaid: ['Berilmadi', 'badge-red'],
    partial: ['Qisman', 'badge-amber'],
  }
  const [label, className] = map[status] || map.unpaid
  return <span className={`badge ${className}`}>{label}</span>
}

export function AttendanceBadge({ status }) {
  const map = {
    present: ['Keldi', 'badge-green'],
    late: ['Kechikdi', 'badge-amber'],
    absent: ['Yo‘q', 'badge-red'],
  }
  const [label, className] = map[status] || map.absent
  return <span className={`badge ${className}`}>{label}</span>
}
