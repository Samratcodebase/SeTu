import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Clock3, LogIn, Send } from 'lucide-react'
import {
  createHelpRequest, getMyHelpRequests, updateHelpRequestStatus,
} from '../api'

const OPERATOR_ROLES = ['CSC_OPERATOR', 'PANCHAYAT_ADMIN', 'DISTRICT_ADMIN', 'SUPER_ADMIN']

export default function Help({ user, openAuth }) {
  const [form, setForm] = useState({ category: 'GENERAL_DIGITAL_HELP', subject: '', description: '' })
  const [requests, setRequests] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [statusUpdates, setStatusUpdates] = useState({})
  const [statusError, setStatusError] = useState('')
  const [savingRequest, setSavingRequest] = useState('')
  const canUpdateStatus = OPERATOR_ROLES.includes(user?.role)

  useEffect(() => {
    if (!user) return
    let active = true
    getMyHelpRequests()
      .then(items => { if (active) setRequests(items) })
      .catch(requestError => { if (active) setError(requestError.message) })
    return () => { active = false }
  }, [user])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      await createHelpRequest(form)
      setMessage('Your help request was submitted.')
      setForm({ category: 'GENERAL_DIGITAL_HELP', subject: '', description: '' })
      setRequests(await getMyHelpRequests())
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const saveStatus = async (event, request) => {
    event.preventDefault()
    setSavingRequest(request.id)
    setStatusError('')
    const update = statusUpdates[request.id] || {}
    try {
      const updated = await updateHelpRequestStatus(request.id, {
        status: update.status || 'UNDER_REVIEW',
        ...(update.operatorNote !== undefined ? { operatorNote: update.operatorNote } : {}),
      })
      setRequests(current => current.map(item => item.id === updated.id ? updated : item))
    } catch (requestError) {
      setStatusError(requestError.message)
    } finally {
      setSavingRequest('')
    }
  }

  return (
    <section className="page-section container help-page">
      <div className="page-heading">
        <span className="kicker">PERSONAL ASSISTANCE</span>
        <h1>Request human help</h1>
        <p>Describe what you need. An authorized support operator can review your request.</p>
      </div>
      {!user ? (
        <div className="auth-required">
          <div><LogIn /></div>
          <h3>Sign in to continue</h3>
          <p>You need an account to create and track help requests.</p>
          <button className="primary" onClick={openAuth}>Sign in <ArrowRight size={18} /></button>
        </div>
      ) : (
        <div className="help-layout">
          <form className="help-form" onSubmit={submit}>
            <h3>New request</h3>
            <label>
              Category
              <select value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}>
                <option value="GOVERNMENT_SCHEME">Government scheme</option>
                <option value="DOCUMENT_HELP">Document help</option>
                <option value="CYBER_FRAUD">Cyber fraud</option>
                <option value="GENERAL_DIGITAL_HELP">General digital help</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
            <label>
              Subject
              <input value={form.subject} onChange={event => setForm({ ...form, subject: event.target.value })} minLength={3} maxLength={150} placeholder="Brief summary" />
            </label>
            <label>
              Details
              <textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} minLength={10} maxLength={3000} placeholder="Explain what help you need..." />
            </label>
            {error && <div className="error-box">{error}</div>}
            {message && <div className="success-box"><CheckCircle2 /> {message}</div>}
            <button className="primary full">Submit request <Send size={18} /></button>
          </form>
          <div className="requests-list">
            <h3>My requests</h3>
            {statusError && <div className="error-box">{statusError}</div>}
            {requests.map(item => (
              <article key={item.id}>
                <div>
                  <span className={`status ${item.status.toLowerCase().replaceAll('_', '-')}`}>{item.status.replaceAll('_', ' ')}</span>
                  <small>{new Date(item.createdAt).toLocaleDateString()}</small>
                </div>
                <h4>{item.subject}</h4>
                <p>{item.description}</p>
                {item.operatorNote && (
                  <div className="operator-note"><strong>Operator note</strong><p>{item.operatorNote}</p></div>
                )}
                {canUpdateStatus && (
                  <form className="operator-controls" onSubmit={event => saveStatus(event, item)}>
                    <select
                      aria-label="Request status"
                      value={statusUpdates[item.id]?.status || 'UNDER_REVIEW'}
                      onChange={event => setStatusUpdates(current => ({
                        ...current,
                        [item.id]: { ...current[item.id], status: event.target.value },
                      }))}
                    >
                      <option value="UNDER_REVIEW">Under review</option>
                      <option value="MORE_INFO_REQUIRED">More information required</option>
                      <option value="IN_PROGRESS">In progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                    <input
                      aria-label="Operator note"
                      maxLength={2000}
                      placeholder="Optional operator note"
                      value={statusUpdates[item.id]?.operatorNote ?? item.operatorNote ?? ''}
                      onChange={event => setStatusUpdates(current => ({
                        ...current,
                        [item.id]: { ...current[item.id], operatorNote: event.target.value },
                      }))}
                    />
                    <button className="secondary" disabled={savingRequest === item.id}>
                      {savingRequest === item.id ? 'Saving…' : 'Update'}
                    </button>
                  </form>
                )}
              </article>
            ))}
            {!requests.length && <div className="empty-state small"><Clock3 /><p>No requests yet.</p></div>}
          </div>
        </div>
      )}
    </section>
  )
}
