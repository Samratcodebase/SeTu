import { useEffect, useState } from 'react'
import { AlertTriangle, ExternalLink, Landmark, Search, ArrowRight } from 'lucide-react'
import {
  explainDocument, getDocumentChecklist, getScheme, getSchemes,
} from '../api'
import isSecureExternalUrl from '../utils/isSecureExternalUrl'

export default function Schemes({ navigate }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [categories, setCategories] = useState(['All'])
  const [schemes, setSchemes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const hasFilters = Boolean(query.trim()) || category !== 'All'
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const items = await getSchemes({ q: query, category })
        if (active) {
          setSchemes(items)
          if (!hasFilters) {
            setCategories(['All', ...new Set(items.map(item => item.category).filter(Boolean))])
          }
        }
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }, hasFilters ? 250 : 0)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, category])

  const openScheme = (scheme) => {
    navigate(`/schemes/${encodeURIComponent(scheme.id)}`)
  }

  return (
    <section className="page-section container">
      <div className="page-heading">
        <span className="kicker">SCHEME DIRECTORY</span>
        <h1>Find a scheme for you</h1>
        <p>Search current published government schemes and their documented requirements.</p>
      </div>
      <div className="search-bar">
        <Search size={20} />
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by scheme name or keyword..." />
      </div>
      <div className="filter-row">
        {categories.map(item => (
          <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>
      {error && <div className="error-box"><AlertTriangle /> {error}</div>}
      {loading ? (
        <div className="loading-grid">{[1, 2, 3].map(item => <div className="skeleton" key={item} />)}</div>
      ) : (
        <div className="scheme-grid">
          {schemes.map((scheme, index) => (
            <article className="scheme-card" key={scheme.id}>
              <div className="scheme-card-head">
                <span className="scheme-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="level-pill">{scheme.level}</span>
              </div>
              <h3>{scheme.name}</h3>
              <p>{scheme.description}</p>
              <div className="scheme-meta">
                <span>{scheme.category}</span>
                {scheme.lastVerifiedAt && <small>Verified {new Date(scheme.lastVerifiedAt).toLocaleDateString()}</small>}
              </div>
              <button onClick={() => openScheme(scheme)}>View details <ArrowRight size={17} /></button>
            </article>
          ))}
          {!schemes.length && (
            <div className="empty-state"><Search /><h3>No schemes found</h3><p>Try another search or category.</p></div>
          )}
        </div>
      )}
    </section>
  )
}

export function SchemeDetail({ id, navigate }) {
  const [scheme, setScheme] = useState(null)
  const [checklist, setChecklist] = useState([])
  const [checkedDocuments, setCheckedDocuments] = useState(() => {
    if (!id) return []
    try {
      return JSON.parse(localStorage.getItem(`cybersetu_checklist_${id}`)) || []
    } catch {
      return []
    }
  })
  const [documentLanguage, setDocumentLanguage] = useState('en')
  const [explanation, setExplanation] = useState(null)
  const [explaining, setExplaining] = useState(false)
  const [documentError, setDocumentError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    let active = true
    Promise.all([getScheme(id), getDocumentChecklist(id)])
      .then(([detail, documents]) => {
        if (active) {
          setScheme(detail)
          setChecklist(documents.checklist)
        }
      })
      .catch(requestError => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [id])

  const toggleDocument = (documentId) => {
    setCheckedDocuments(current => {
      const next = current.includes(documentId)
        ? current.filter(item => item !== documentId)
        : [...current, documentId]
      localStorage.setItem(`cybersetu_checklist_${id}`, JSON.stringify(next))
      return next
    })
  }

  const explain = async (documentName) => {
    setExplaining(true)
    setDocumentError('')
    try {
      setExplanation(await explainDocument({ documentName, language: documentLanguage }))
    } catch (requestError) {
      setDocumentError(requestError.message)
    } finally {
      setExplaining(false)
    }
  }

  if (!id) {
    return (
      <section className="page-section container">
        <div className="empty-state">
          <Landmark /><h3>Select a scheme first</h3>
          <button className="primary" onClick={() => navigate('schemes')}>Browse schemes</button>
        </div>
      </section>
    )
  }
  if (error) return <section className="page-section container"><div className="error-box">{error}</div></section>
  if (!scheme) return <section className="page-section container"><div className="loading-line" /></section>

  return (
    <section className="page-section container detail-page">
      <button className="back-btn" onClick={() => navigate('schemes')}>← Back to schemes</button>
      <div className="detail-layout">
        <div className="detail-main">
          <span className="level-pill">{scheme.level}</span>
          <h1>{scheme.name}</h1>
          <p className="detail-description">{scheme.description}</p>
          {scheme.department && <p className="scheme-department">{scheme.department}</p>}
          <DetailBlock title="Eligibility" value={scheme.eligibility} />
          <DetailBlock title="Benefits" value={scheme.benefits} />
          <DetailBlock title="How to apply" value={scheme.applicationSteps} />
        </div>
        <aside className="detail-aside">
          <div className="checklist-heading">
            <h3>Document checklist</h3>
            <select value={documentLanguage} onChange={event => setDocumentLanguage(event.target.value)} aria-label="Explanation language">
              <option value="bn">বাংলা</option><option value="en">English</option><option value="hi">हिन्दी</option>
            </select>
          </div>
          {checklist.map(item => (
            <div className="check-row" key={item.id}>
              <input
                id={`document-${item.id}`}
                type="checkbox"
                checked={checkedDocuments.includes(item.id)}
                onChange={() => toggleDocument(item.id)}
              />
              <label htmlFor={`document-${item.id}`}>{item.name}{item.mandatory && <small>Required</small>}</label>
              <button type="button" className="explain-document" disabled={explaining} onClick={() => explain(item.name)}>
                Explain
              </button>
            </div>
          ))}
          {documentError && <div className="error-box">{documentError}</div>}
          {explanation && (
            <div className="document-explanation">
              <strong>{explanation.documentName}</strong>
              <p>{explanation.message}</p>
              <small>{explanation.note}</small>
            </div>
          )}
          {isSecureExternalUrl(scheme.officialUrl) && (
            <a className="official-link" href={scheme.officialUrl} target="_blank" rel="noopener noreferrer">
              Visit official website <ExternalLink size={16} />
            </a>
          )}
          {isSecureExternalUrl(scheme.sourceUrl) && (
            <a className="source-link" href={scheme.sourceUrl} target="_blank" rel="noopener noreferrer">
              View information source <ExternalLink size={14} />
            </a>
          )}
          {scheme.lastVerifiedAt && <small className="verified-note">Last verified {new Date(scheme.lastVerifiedAt).toLocaleDateString()}</small>}
        </aside>
      </div>
    </section>
  )
}

function DetailBlock({ title, value }) {
  const text = typeof value === 'string'
    ? value
    : value == null
      ? 'No additional details provided.'
      : JSON.stringify(value, null, 2)
  return <section className="detail-block"><h2>{title}</h2><p>{text}</p></section>
}
