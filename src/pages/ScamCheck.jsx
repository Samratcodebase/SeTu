import { useEffect, useState } from 'react'
import {
  AlertTriangle, CheckCircle2, Link2, LoaderCircle, MessageSquareText,
  PhoneCall, ShieldCheck, WalletCards,
} from 'lucide-react'
import {
  analyzeScamCall, analyzeScamMessage, analyzeScamPayment, checkScamUrl,
  getMyScamReports, getScamGuidance,
} from '../api'

export default function ScamCheck({ user, openAuth }) {
  const [analysisType, setAnalysisType] = useState('MESSAGE')
  const [source, setSource] = useState('SMS')
  const [value, setValue] = useState('')
  const [language, setLanguage] = useState('en')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState(null)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [guidanceState, setGuidanceState] = useState(null)

  const guidanceTopic = analysisType === 'MESSAGE'
    ? source.toLowerCase()
    : { URL: 'url', CALL: 'call', PAYMENT: 'upi' }[analysisType]
  const guidanceKey = `${guidanceTopic}:${language}`
  const currentGuidance = guidanceState?.key === guidanceKey ? guidanceState : null
  const isUrl = analysisType === 'URL'
  const inputLabel = {
    MESSAGE: 'Paste the suspicious message',
    URL: 'Enter the suspicious link',
    CALL: 'Describe what happened on the call',
    PAYMENT: 'Describe the UPI or payment request',
  }[analysisType]
  const inputHint = {
    MESSAGE: 'Remove any OTP, PIN, password, or account number before you paste it.',
    URL: 'Do not open the link. Paste it here exactly as it appeared.',
    CALL: 'Include who they claimed to be and what they asked you to do.',
    PAYMENT: 'Never share your UPI PIN. You do not need to include account details.',
  }[analysisType]
  const inputPlaceholder = {
    MESSAGE: 'Paste the full message here...',
    URL: 'https://example.com',
    CALL: 'Describe what the caller said or asked you to do...',
    PAYMENT: 'Describe the payment or UPI request...',
  }[analysisType]
  const inputMaxLength = isUrl ? 2048 : 8000

  useEffect(() => {
    let active = true
    getScamGuidance({ topic: guidanceTopic, language })
      .then(guidance => {
        if (active) setGuidanceState({ key: guidanceKey, guidance, error: '' })
      })
      .catch(requestError => {
        if (active) setGuidanceState({ key: guidanceKey, guidance: null, error: requestError.message })
      })
    return () => { active = false }
  }, [guidanceKey, guidanceTopic, language])

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    try {
      let data
      switch (analysisType) {
        case 'MESSAGE':
          data = await analyzeScamMessage({ source, text: value, language })
          break
        case 'URL':
          data = await checkScamUrl({ url: value, language })
          break
        case 'CALL':
          data = await analyzeScamCall({ description: value, language })
          break
        case 'PAYMENT':
          data = await analyzeScamPayment({ text: value, language })
          break
        default:
          throw new Error('Unsupported scam check type.')
      }
      setResult(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    if (!user) {
      openAuth()
      return
    }
    setHistoryLoading(true)
    setHistoryError('')
    try {
      setHistory(await getMyScamReports())
    } catch (requestError) {
      setHistoryError(requestError.message)
    } finally {
      setHistoryLoading(false)
    }
  }

  return (
    <section className="page-section container scam-page">
      <div className="scam-hero">
        <div>
          <span className="kicker"><ShieldCheck size={14} /> PERSONAL CYBER SAFETY</span>
          <h1>Pause. Check. Stay safe.</h1>
          <p>Check a message, link, call, or payment request before you act. Results are helpful guidance, not a guarantee.</p>
        </div>
        <a className="scam-helpline" href="tel:1930">
          <span className="helpline-icon"><PhoneCall size={19} /></span>
          <span><small>Need urgent cyber-fraud help?</small><strong>Call 1930</strong></span>
        </a>
      </div>
      <div className="scam-layout">
        <form className="analyzer-card" onSubmit={submit}>
          <div className="analyzer-title">
            <span className="analyzer-step">01</span>
            <div><span className="kicker">SCAM CHECK</span><h2>What would you like to check?</h2></div>
          </div>
          <div className="scam-type-grid" role="group" aria-label="Choose what to check">
            <button type="button" aria-pressed={analysisType === 'MESSAGE'} className={analysisType === 'MESSAGE' ? 'selected' : ''} onClick={() => { setAnalysisType('MESSAGE'); setValue(''); setResult(null) }}>
              <MessageSquareText size={19} /><span>Message</span>
            </button>
            <button type="button" aria-pressed={analysisType === 'URL'} className={analysisType === 'URL' ? 'selected' : ''} onClick={() => { setAnalysisType('URL'); setValue(''); setResult(null) }}>
              <Link2 size={19} /><span>Website link</span>
            </button>
            <button type="button" aria-pressed={analysisType === 'CALL'} className={analysisType === 'CALL' ? 'selected' : ''} onClick={() => { setAnalysisType('CALL'); setValue(''); setResult(null) }}>
              <PhoneCall size={19} /><span>Phone call</span>
            </button>
            <button type="button" aria-pressed={analysisType === 'PAYMENT'} className={analysisType === 'PAYMENT' ? 'selected' : ''} onClick={() => { setAnalysisType('PAYMENT'); setValue(''); setResult(null) }}>
              <WalletCards size={19} /><span>UPI / payment</span>
            </button>
          </div>
          {analysisType === 'MESSAGE' && (
            <div className="form-row source-row">
              <label htmlFor="message-source">Message source</label>
              <select id="message-source" value={source} onChange={event => { setSource(event.target.value); setResult(null) }}>
                <option value="SMS">SMS</option>
                <option value="WHATSAPP">WhatsApp</option>
              </select>
            </div>
          )}
          <div className="input-label-row">
            <label htmlFor="scam-input">{inputLabel}</label>
            <span>{value.length}/{inputMaxLength}</span>
          </div>
          {isUrl
            ? <input id="scam-input" className="url-input" type="url" required value={value} onChange={event => setValue(event.target.value)} maxLength={inputMaxLength} placeholder={inputPlaceholder} />
            : <textarea id="scam-input" required value={value} onChange={event => setValue(event.target.value)} minLength={5} maxLength={inputMaxLength} placeholder={inputPlaceholder} />}
          <p className="input-hint"><ShieldCheck size={15} />{inputHint}</p>
          <div className="form-row language-row">
            <label htmlFor="scam-language">Response language</label>
            <select id="scam-language" value={language} onChange={event => setLanguage(event.target.value)}>
              <option value="bn">বাংলা</option><option value="en">English</option><option value="hi">हिन्दी</option>
            </select>
          </div>
          {error && <div className="error-box" role="alert"><AlertTriangle /> {error}</div>}
          <button className="primary full analyze-button" disabled={loading || !value.trim()}>
            {loading ? <>Checking safely… <LoaderCircle className="loading-spinner" size={18} /></> : <>Check for warning signs <ShieldCheck size={18} /></>}
          </button>
          <small className="privacy-note">Never enter an OTP, password, UPI PIN, or full payment details.</small>
          <button type="button" className="history-toggle" onClick={loadHistory} disabled={historyLoading}>
            {historyLoading ? 'Loading your reports…' : user ? 'View my report history' : 'Sign in to view report history'}
          </button>
        </form>
        <div className="scam-results">
          {result
            ? <AnalysisResult result={result} />
            : <div className="safety-panel"><div className="safety-ring"><ShieldCheck /></div><h3>Stay cautious</h3><p>We will highlight possible indicators and suggest safe next steps.</p></div>}
          <SafetyGuidance
            guidance={currentGuidance?.guidance}
            loading={!currentGuidance}
            error={currentGuidance?.error || ''}
          />
        </div>
      </div>
      {(history || historyError) && (
        <section className="scam-history" aria-labelledby="history-heading">
          <div className="history-title">
            <div><span className="kicker">YOUR REPORTS</span><h2 id="history-heading">Recent scam checks</h2></div>
            <button type="button" onClick={loadHistory} disabled={historyLoading}>Refresh</button>
          </div>
          {historyError && <div className="error-box">{historyError}</div>}
          {!historyError && history?.length === 0 && (
            <p className="history-empty">No saved reports were returned. The backend currently saves public scam checks anonymously, so they may not appear here.</p>
          )}
          {history?.map(report => (
            <article className="history-item" key={report.id}>
              <span className={`status ${report.risk.toLowerCase().replaceAll('_', '-')}`}>{report.risk.replaceAll('_', ' ')}</span>
              <span>{reportTypeLabel(report.inputType)}</span>
              <span>Score {report.score}/100</span>
              <span>{new Date(report.createdAt).toLocaleString()}</span>
              <p>{report.explanation}</p>
            </article>
          ))}
        </section>
      )}
    </section>
  )
}

function reportTypeLabel(inputType) {
  return {
    TEXT: 'Message check',
    SMS: 'SMS check',
    WHATSAPP: 'WhatsApp check',
    CALL: 'Call check',
    UPI: 'UPI/payment check',
    URL: 'URL check',
  }[inputType] || 'Scam check'
}

function SafetyGuidance({ guidance, loading, error }) {
  return (
    <section className="guidance-card">
      <span className="kicker">SAFETY GUIDANCE</span>
      {loading && <p>Loading safety guidance…</p>}
      {error && <div className="error-box">{error}</div>}
      {guidance && (
        <>
          <h3>{guidance.title}</h3>
          <p>{guidance.summary}</p>
          <h4>Warning signs</h4>
          <ul>
            {guidance.warningSigns.map((item, index) => (
              <li key={`${item.label}-${index}`}><strong>{item.label}</strong> — {item.explanation}</li>
            ))}
          </ul>
          <h4>What to do</h4>
          <ul>{guidance.recommendedActions.map((action, index) => <li key={index}>{action}</li>)}</ul>
          <small>{guidance.uncertainty}</small>
          <div className="guidance-helpline">
            <a href={`tel:${guidance.helpline.number}`}>Call {guidance.helpline.number}</a>
            <a href={guidance.helpline.website} target="_blank" rel="noopener noreferrer">{guidance.helpline.name}</a>
          </div>
        </>
      )}
    </section>
  )
}

function AnalysisResult({ result }) {
  const { report, analysis } = result
  const riskClass = report.risk === 'HIGH_RISK' ? 'high' : report.risk === 'NEEDS_VERIFICATION' ? 'medium' : 'low'
  return (
    <div className={`analysis-result ${riskClass}`}>
      <div className="risk-head">
        <div><span>RISK ASSESSMENT</span><h3>{report.risk.replaceAll('_', ' ')}</h3></div>
        <div className="score-ring"><strong>{report.score}</strong><small>/100</small></div>
      </div>
      <p className="analysis-explanation">{analysis.explanation}</p>
      <h4>Warning indicators</h4>
      <div className="indicator-list">
        {analysis.indicators.map((item, index) => (
          <div key={index}>
            <span className={`severity ${item.severity.toLowerCase()}`}>{item.severity}</span>
            <div><strong>{item.label}</strong><p>{item.evidence}</p></div>
          </div>
        ))}
      </div>
      <h4>Recommended actions</h4>
      <ul className="action-list">
        {analysis.recommendedActions.map((item, index) => <li key={index}><CheckCircle2 /> {item}</li>)}
      </ul>
      {analysis.uncertainty && <small className="uncertainty">{analysis.uncertainty}</small>}
    </div>
  )
}
