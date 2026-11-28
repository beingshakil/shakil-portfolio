"use client"
// Closing contact section on warm paper (dark in dark mode): pitch + direct details on the left,
// the message form (Web3Forms) on the right.
import { useState } from 'react'
import { Eyebrow, Section, headingClass } from './SectionHeading'
import RevealText from './RevealText'

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-gray-200 bg-paper/70 px-4 py-2.5 text-[15px] text-dark placeholder:text-gray-400 outline-none transition-colors hover:border-gray-300 focus:border-dark focus:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-white/30 dark:hover:border-white/20 dark:focus:border-secondary dark:focus:bg-white/[0.06]'
const labelClass = 'font-eyebrow text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-white/50'

const ICONS = {
  mail: 'M3 7l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z',
  clock: 'M12 7v5l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z',
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
)

const DetailRow = ({ icon, label, children }) => (
  <div className="flex items-center gap-4 py-3.5">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dark/10 bg-white text-primary dark:border-white/10 dark:bg-white/[0.04] dark:text-secondary" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="h-[18px] w-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[icon]} />
      </svg>
    </span>
    <div className="min-w-0">
      <dt className={labelClass}>{label}</dt>
      <dd className="mt-0.5 truncate text-[15px] font-medium text-dark dark:text-white">{children}</dd>
    </div>
  </div>
)

const Contact = ({ content }) => {
  const [result, setResult] = useState('')
  const [sending, setSending] = useState(false)

  const onSubmit = async (event) => {
    event.preventDefault()
    setSending(true)
    setResult(content.sendingText)
    const formData = new FormData(event.target)
    formData.append('access_key', content.web3formsKey)

    try {
      const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData })
      const data = await response.json()
      if (data.success) {
        setResult(content.successText)
        event.target.reset()
      } else {
        setResult(data.message || 'Something went wrong. Please try again.')
      }
    } catch {
      setResult('Something went wrong. Please try again or email me directly.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Section id="contact" tone="paper">
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Primary conversion path + direct details */}
        <div className="lg:col-span-5">
          <Eyebrow>{content.eyebrow}</Eyebrow>
          <RevealText text={content.heading} className={`mt-5 ${headingClass}`} />
          <p className="mt-5 max-w-md text-base leading-relaxed text-gray-600 dark:text-white/65">{content.content}</p>

          <a
            href={content.bookCallHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-3.5 text-sm font-semibold text-dark shadow-lg shadow-secondary/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-secondary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-dark focus-visible:ring-offset-2 focus-visible:ring-offset-paper dark:hover:bg-light dark:focus-visible:ring-secondary dark:focus-visible:ring-offset-deep motion-reduce:hover:translate-y-0"
          >
            {content.bookCallText}
            <Arrow />
          </a>

          <dl className="mt-9 divide-y divide-dark/10 border-y border-dark/10 dark:divide-white/10 dark:border-white/10">
            <DetailRow icon="mail" label={content.emailLabel}>
              <a href={`mailto:${content.email}`} className="transition-colors hover:text-primary dark:hover:text-secondary">
                {content.email}
              </a>
            </DetailRow>
            {content.responseText && (
              <DetailRow icon="clock" label={content.responseLabel}>{content.responseText}</DetailRow>
            )}
          </dl>
        </div>

        {/* Alternate contact path */}
        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm shadow-dark/[0.03] dark:border-white/10 dark:bg-white/[0.03] dark:shadow-none sm:p-8 lg:col-span-7"
        >
          <h3 className="text-lg font-semibold tracking-tight text-dark dark:text-white">{content.formTitle}</h3>
          {content.formSubtitle && <p className="mt-1 text-sm text-gray-500 dark:text-white/55">{content.formSubtitle}</p>}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className={labelClass}>{content.nameLabel}</label>
              <input id="contact-name" type="text" name="name" required autoComplete="name" placeholder={content.namePlaceholder} className={fieldClass} />
            </div>
            <div>
              <label htmlFor="contact-email" className={labelClass}>{content.emailFieldLabel}</label>
              <input id="contact-email" type="email" name="email" required autoComplete="email" placeholder={content.emailPlaceholder} className={fieldClass} />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="contact-message" className={labelClass}>{content.messageLabel}</label>
            <textarea id="contact-message" name="message" rows={5} required placeholder={content.messagePlaceholder} className={`${fieldClass} resize-y`} />
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-600 dark:text-white/70" role="status" aria-live="polite">{result}</p>
            <button
              type="submit"
              disabled={sending}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-dark px-7 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-primaryDark focus:outline-none focus-visible:ring-2 focus-visible:ring-dark focus-visible:ring-offset-2 dark:bg-white dark:text-dark dark:hover:bg-secondary dark:focus-visible:ring-white dark:focus-visible:ring-offset-deep disabled:pointer-events-none disabled:opacity-60 motion-reduce:hover:translate-y-0"
            >
              {sending ? content.sendingText : content.submitText}
              <Arrow />
            </button>
          </div>
        </form>
      </div>
    </Section>
  )
}

export default Contact
