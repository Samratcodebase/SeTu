import { ArrowRight } from 'lucide-react'

export default function ServiceCard({ icon, number, title, text, action, onClick, accent }) {
  return (
    <article className={accent ? 'service-card accent' : 'service-card'}>
      <div className="card-top"><div className="service-icon">{icon}</div><span>{number}</span></div>
      <h3>{title}</h3>
      <p>{text}</p>
      <button onClick={onClick}>{action} <ArrowRight size={17} /></button>
    </article>
  )
}
