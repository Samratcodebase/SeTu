import {
  ArrowRight, ShieldCheck, Landmark, Bot, CircleHelp,
  Languages, ChevronRight,
} from 'lucide-react'
import HeroVisual from '../components/home/HeroVisual'
import ServiceCard from '../components/home/ServiceCard'

export default function Home({ navigate }) {
  return (
    <>
      <section className="hero-section">
        <div className="hero-grid container">
          <div className="hero-copy">
            <div className="eyebrow"><span /> Digital access for every citizen</div>
            <h1>Government services,<br /><em>made simple.</em></h1>
            <p>Discover schemes, understand documents, check online risks, and get clear help— in a language you understand.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => navigate('schemes')}>Explore schemes <ArrowRight size={18} /></button>
              <button className="text-btn" onClick={() => navigate('scam')}>Check a suspicious message <ChevronRight size={18} /></button>
            </div>
            <div className="trust-row">
              <div><ShieldCheck /><span><strong>Private & secure</strong><small>Your data stays protected</small></span></div>
              <div><Languages /><span><strong>3 languages</strong><small>বাংলা · English · हिन्दी</small></span></div>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>
      <section className="quick-section container">
        <div className="section-heading">
          <div><span className="kicker">QUICK SERVICES</span><h2>How can we help you today?</h2></div>
        </div>
        <div className="service-grid">
          <ServiceCard icon={<Landmark />} number="01" title="Find government schemes" text="Search published schemes and understand eligibility and benefits." action="Browse schemes" onClick={() => navigate('schemes')} />
          <ServiceCard icon={<ShieldCheck />} number="02" title="Check scam or fraud" text="Analyze a message or link for warning signs before you act." action="Check now" onClick={() => navigate('scam')} accent />
          <ServiceCard icon={<Bot />} number="03" title="Ask the citizen assistant" text="Get clear answers and next steps for your specific question." action="Start asking" onClick={() => navigate('assistant')} />
        </div>
      </section>
      <section className="help-banner container">
        <div className="help-icon"><CircleHelp /></div>
        <div><span className="kicker">NEED PERSONAL HELP?</span><h3>Talk to a support operator</h3><p>Submit a request and a trained operator can guide you through the process.</p></div>
        <button className="secondary" onClick={() => navigate('help')}>Request help <ArrowRight size={18} /></button>
      </section>
    </>
  )
}
