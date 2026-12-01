import { ShieldCheck, Landmark, Bot, CheckCircle2, Languages } from 'lucide-react'

export default function HeroVisual() {
  return (
    <div className="hero-visual" aria-label="Digital services illustration">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" />
      <div className="phone-card">
        <div className="phone-top"><span /><span /><span /></div>
        <div className="mini-header"><ShieldCheck size={17} /><strong>CyberSetu</strong></div>
        <div className="mini-copy"><span>Good morning</span><strong>Welcome back</strong></div>
        <div className="mini-services">
          <div><Landmark /><span>My Schemes</span></div>
          <div><ShieldCheck /><span>Safety Check</span></div>
          <div><Bot /><span>Ask AI</span></div>
        </div>
        <div className="mini-alert"><CheckCircle2 size={17} /><div><strong>All services ready</strong><span>Start with what you need</span></div></div>
      </div>
      <div className="float-chip chip-top"><ShieldCheck /><span><strong>Verified</strong><small>Official sources</small></span></div>
      <div className="float-chip chip-bottom"><Languages /><span><strong>Accessible</strong><small>Available in 3 languages</small></span></div>
    </div>
  )
}
