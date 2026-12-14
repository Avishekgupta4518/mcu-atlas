import { useState, type FormEvent } from 'react'

const FORM_ACTION = 'https://formsubmit.co/ajax/00860df819358f7ee6b2e253cd8a54e2'

export function FeedbackForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const honey = new FormData(form).get('_honey')
    if (typeof honey === 'string' && honey.trim()) {
      return
    }
    if (status === 'sending') return

    setStatus('sending')
    try {
      const response = await fetch(FORM_ACTION, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) throw new Error('Feedback request failed')
      const result: unknown = await response.json()
      if (
        typeof result !== 'object' ||
        result === null ||
        !('success' in result) ||
        (result.success !== true && result.success !== 'true')
      ) {
        throw new Error('Feedback was not accepted')
      }

      form.reset()
      setName('')
      setEmail('')
      setMessage('')
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="feedback panel" action={FORM_ACTION} method="POST" onSubmit={onSubmit} aria-busy={status === 'sending'}>
      <div className="feedback-copy">
        <p className="feedback-kicker">Help make the atlas better</p>
        <h2>Share your feedback</h2>
        <p>Found something off or have an idea? Send a note and help us keep the chart useful and up to date.</p>
      </div>
      <input type="hidden" name="_subject" value="MCU Atlas feedback" />
      <input type="hidden" name="_template" value="table" />
      <input type="hidden" name="_captcha" value="false" />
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
        <button className="solid-button" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending...' : 'Send feedback'}
          {status !== 'sending' && <span aria-hidden="true">→</span>}
        </button>
        {(status === 'success' || status === 'error') && (
          <p
            className={`feedback-status feedback-status-${status}`}
            role={status === 'error' ? 'alert' : 'status'}
          >
            {status === 'success'
              ? 'Feedback sent! Thanks for helping make the atlas better.'
              : "We couldn't send your feedback. Please check your connection and try again."}
          </p>
        )}
      </div>
    </form>
  )
}
