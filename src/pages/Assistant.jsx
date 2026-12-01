import { useState } from 'react'
import { AlertTriangle, Bot, CircleHelp, Send } from 'lucide-react'
import { askAssistant } from '../api'
import isSecureExternalUrl from '../utils/isSecureExternalUrl'

export default function Assistant({ navigate }) {
  const [question, setQuestion] = useState('')
  const [language, setLanguage] = useState('en')
  const [schemeId, setSchemeId] = useState('')
  const [answer, setAnswer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const body = { question, language }
      if (schemeId.trim()) body.schemeId = schemeId.trim()
      setAnswer(await askAssistant(body))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-section container assistant-page">
      <div className="assistant-heading">
        <div><span className="kicker">CITIZEN ASSISTANT</span><h1>Ask. Understand. Act.</h1></div>
        <div className="bot-avatar"><Bot /></div>
      </div>
      <div className="chat-layout">
        <aside className="chat-context">
          <h3>About this assistant</h3>
          <p>Ask in general terms or provide a scheme ID or slug for more specific guidance.</p>
          <div className="context-note">
            <AlertTriangle />
            <span><strong>Important</strong><small>The assistant does not make eligibility decisions or submit applications.</small></span>
          </div>
        </aside>
        <div className="chat-panel">
          <form className="chat-form" onSubmit={submit}>
            <textarea value={question} onChange={event => setQuestion(event.target.value)} minLength={3} maxLength={3000} placeholder="Ask a question about a scheme or public service..." />
            <div className="chat-options">
              <input value={schemeId} onChange={event => setSchemeId(event.target.value)} placeholder="Scheme ID or slug (optional)" />
              <select value={language} onChange={event => setLanguage(event.target.value)}>
                <option value="bn">বাংলা</option><option value="en">English</option><option value="hi">हिन्दी</option>
              </select>
              <button className="send-btn" disabled={loading || question.trim().length < 3}><Send size={18} /></button>
            </div>
          </form>
          {error && <div className="error-box"><AlertTriangle /> {error}</div>}
          {answer && (
            <div className="assistant-answer">
              <Bot />
              <div>
                <span>ASSISTANT</span>
                <p>{answer.answer}</p>
                {answer.sourceName && isSecureExternalUrl(answer.sourceUrl) && (
                  <a href={answer.sourceUrl} target="_blank" rel="noopener noreferrer">Source: {answer.sourceName}</a>
                )}
                <h4>Next steps</h4>
                <ul>{answer.nextSteps.map((step, index) => <li key={index}>{step}</li>)}</ul>
                {answer.needsHumanHelp && (
                  <button type="button" className="human-help" onClick={() => navigate('help')}>
                    <CircleHelp /> Request human help
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
