import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Turnstile, type TurnstileHandle } from '../components/Turnstile';
import { COPY, fill, LINKS } from '../content/site';

type Status = 'idle' | 'sending' | 'sent' | 'invalid' | 'challenge' | 'failed';

/** Null until the club switches the spam check on. */
const TURNSTILE_SITE_KEY: string | null = LINKS.turnstileSiteKey;

export function ContactPage() {
  const [status, setStatus] = useState<Status>('idle');
  const [replyTo, setReplyTo] = useState('');
  const [token, setToken] = useState('');
  const challenge = useRef<TurnstileHandle>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    setReplyTo(email);
    if (TURNSTILE_SITE_KEY && !token) {
      setStatus('challenge');
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch(LINKS.contactApi, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: String(data.get('name') ?? ''),
          email,
          phone: String(data.get('phone') ?? ''),
          about: String(data.get('about') ?? ''),
          message: String(data.get('message') ?? ''),
          company: String(data.get('company') ?? ''),
          turnstile: token,
        }),
      });
      if (response.ok) setStatus('sent');
      else if (response.status === 400) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        setStatus(body.error === 'challenge' ? 'challenge' : 'invalid');
      } else setStatus('failed');
    } catch {
      setStatus('failed');
    }
    challenge.current?.reset();
  }

  if (status === 'sent') {
    return (
      <div className="wrap page">
        <p className="kicker">{COPY.contact.title}</p>
        <h1>{COPY.contact.sentTitle}</h1>
        <div className="sent-note">
          <p>
            {COPY.contact.sentBefore} <strong>{replyTo}</strong>.
          </p>
          <button type="button" onClick={() => setStatus('idle')}>
            {COPY.contact.another}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <h1>{COPY.contact.title}</h1>
      <p className="lede">{COPY.contact.lede}</p>
      <form className="contact-form" onSubmit={onSubmit} noValidate>
        <label>
          {COPY.contact.name}
          <input name="name" type="text" autoComplete="name" required maxLength={80} />
        </label>
        <label>
          {COPY.contact.email}
          <input name="email" type="email" autoComplete="email" required maxLength={120} />
        </label>
        <label>
          {COPY.contact.phone}
          <input name="phone" type="tel" autoComplete="tel" maxLength={30} />
          <span className="field-hint">{COPY.contact.phoneHint}</span>
        </label>
        <label>
          {COPY.contact.about}
          <select name="about" defaultValue="general" required>
            {COPY.contact.topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          {COPY.contact.message}
          <textarea name="message" required maxLength={4000} rows={6} />
        </label>
        <label className="hp">
          Company
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </label>
        {TURNSTILE_SITE_KEY ? <Turnstile ref={challenge} siteKey={TURNSTILE_SITE_KEY} onToken={setToken} /> : null}
        {status === 'invalid' ? <p className="form-error">{COPY.contact.invalid}</p> : null}
        {status === 'challenge' ? <p className="form-error">{COPY.contact.challenge}</p> : null}
        {status === 'failed' ? (
          <p className="form-error">{fill(COPY.contact.failed, { email: LINKS.contactTo })}</p>
        ) : null}
        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? COPY.contact.sending : COPY.contact.send}
        </button>
        <p className="field-hint">
          <Link to={LINKS.routes.privacy}>{COPY.contact.privacy}</Link>
        </p>
      </form>
    </div>
  );
}
