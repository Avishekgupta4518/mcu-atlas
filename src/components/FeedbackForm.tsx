import { useEffect, useState, type FormEvent } from 'react'

const FORM_ACTION = 'https://formsubmit.co/00860df819358f7ee6b2e253cd8a54e2'

function returnUrl() {
  const url = new URL(window.location.href)
  url.searchParams.set('feedback', 'sent')
  return url.toString()
}

export function FeedbackForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [sent] = useState(() => new URLSearchParams(window.location.search).get('feedback') === 'sent')

  useEffect(() => {
    if (!sent) return
    const url = new URL(window.location.href)
    if (!url.searchParams.has('feedback')) return
    url.searchParams.delete('feedback')
    const next = `${url.pathname}${url.search}${url.hash}`
    window.history.replaceState(null, '', next || '/')
  }, [sent])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const honey = new FormData(event.currentTarget).get('_honey')
    if (typeof honey === 'string' && honey.trim()) {
      event.preventDefault()
      return
    }
    const next = event.currentTarget.querySelector<HTMLInputElement>('input[name="_next"]')
    if (next) next.value = returnUrl()
  }

  return (
    <form className="feedback panel" action={FORM_ACTION} method="POST" onSubmit={onSubmit}>
      <div className="feedback-copy">
        <p className="feedback-kicker">Help make the atlas better</p>
        <h2>Share your feedback</h2>
        <p>Found something off or have an idea? Send a note and help us keep the chart useful and up to date.</p>
      </div>
      <input type="hidden" name="_subject" value="MCU Atlas feedback" />
      <input type="hidden" name="_template" value="table" />
      <input type="hidden" name="_captcha" value="false" />
      <input type="hidden" name="_next" value="https://mcuinorder.vercel.app/?feedback=sent" />
      <div className="feedback-grid">
        <label htmlFor="feedback-name">
          Name
          <input
            id="feedback-name"
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label htmlFor="feedback-email">
          Email
          <input
            id="feedback-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={120}
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label htmlFor="feedback-topic">
          What is this about?
          <select id="feedback-topic" name="topic" defaultValue="">
            <option value="">Choose a topic (optional)</option>
            <option value="Correction">Correction</option>
            <option value="Missing title">Missing title</option>
            <option value="Suggestion">Suggestion</option>
            <option value="Other">Other</option>
          </select>
        </label>
      </div>
      <div className="feedback-message">
        <label htmlFor="feedback-message">Your message</label>
        <textarea
          id="feedback-message"
          name="message"
          required
          minLength={8}
          maxLength={1500}
          rows={5}
          placeholder="Tell us what you noticed or what could be better..."
          aria-describedby="feedback-message-hint"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <div className="feedback-message-meta">
          <span id="feedback-message-hint">At least 8 characters, please.</span>
          <span aria-hidden="true">{message.length} / 1500</span>
        </div>
      </div>
      <input className="sr-only" type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="feedback-actions">
        <button className="solid-button" type="submit">
          Send feedback <span aria-hidden="true">→</span>
        </button>
        {sent && (
          <p className="feedback-status" role="status">
            Thanks — your feedback is on its way.
          </p>
        )}
      </div>
    </form>
  )
}
