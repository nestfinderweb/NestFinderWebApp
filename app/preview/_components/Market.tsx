'use client'

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ChevronDown, MapPin, X } from 'lucide-react'
import { DISTRICTS, money, range, type Brief } from './data'
import { MORE_BRIEFS } from './market-data'
import PreviewChip from './PreviewChip'
import { SCENES } from './scenes'

const OUTWARD = /^([A-Z]{1,2}[0-9][A-Z0-9]?)(\s*[0-9][A-Z]{2})?$/
const HERE = '/market'

const BEDS: string[][] = [['0', 'Any'], ['1', '1 bed'], ['2', '2 bed'], ['3', '3 bed'], ['4', '4 bed'], ['5', '5+ bed']]
const TYPES: string[][] = [['any', 'Any'], ['house', 'House'], ['flat', 'Flat']]
const PRICES = [300000, 400000, 500000, 600000, 700000, 800000, 900000, 1000000, 1250000, 1500000]

/** '3–4 bed' → [3, 4] */
export const bedRange = (beds: string) => {
  const m = beds.match(/(\d)(?:\D+(\d))?/)
  const min = m ? Number(m[1]) : 0
  return [min, m?.[2] ? Number(m[2]) : min]
}
export const isFlat = (type: string) => /flat|maisonette/i.test(type)

export default function Market({ query }: { query: string }) {
  const parsed = query.trim().toUpperCase().match(OUTWARD)
  const code = parsed?.[1]
  const index = DISTRICTS.findIndex((d) => d.code === code)
  return (
    <>
      {index === -1 ? <Start code={code} invalid={Boolean(query.trim()) && !parsed} /> : <Results index={index} />}
      <PreviewBar code={index === -1 ? undefined : code} />
    </>
  )
}

/* ---------- The photograph at the top of the page, with the words in its mist ---------- */
export function Head({ scene, tall, children }: { scene: number; tall?: boolean; children: React.ReactNode }) {
  const { photo, shift } = SCENES[scene]
  return (
    <div className={`mk-frame${tall ? ' is-tall' : ''}`}>
      <div className="mk-scene" style={{ '--shift': shift } as React.CSSProperties}>
        <img src={`/preview/${photo}.jpg`} srcSet={`/preview/${photo}-1440.jpg 1440w, /preview/${photo}.jpg 2560w`} sizes="(max-width: 1099px) 1200px, 100vw" alt="" />
      </div>
      <div className="mk-veil" />
      {children}
    </div>
  )
}

export function Lookup({ initial = '', warn }: { initial?: string; warn?: string }) {
  const router = useRouter()
  const [text, setText] = useState(initial)
  const [hint, setHint] = useState(warn)

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const match = text.trim().toUpperCase().match(OUTWARD)
    if (!match) {
      setHint('Enter a UK postcode, like SW11 or SW11 6QT')
      return
    }
    // only the district goes in the address, never the full postcode
    router.push(`${HERE}?postcode=${match[1]}`)
  }

  return (
    <>
      <form className="search glass" onSubmit={onSubmit} role="search">
        <label className="search-field">
          <MapPin size={18} strokeWidth={1.5} aria-hidden="true" />
          <span className="sr">Your postcode</span>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (hint) setHint(undefined)
            }}
            placeholder="Your postcode"
            autoComplete="postal-code"
            autoCapitalize="characters"
            autoCorrect="off"
            enterKeyHint="search"
            spellCheck={false}
          />
        </label>
        <button className="btn btn-ink" type="submit" aria-label="See who is looking">
          <span className="search-label">See who&rsquo;s looking</span>
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </form>
      {hint && (
        <p className="hint is-warn" aria-live="polite">
          {hint}
        </p>
      )}
    </>
  )
}

/* ---------- No postcode yet, or one nobody has posted a brief for ---------- */
function Start({ code, invalid }: { code?: string; invalid: boolean }) {
  return (
    <section className="mk-head">
      <Head scene={0} tall>
        {code ? (
          <>
            <p className="mk-where">
              <span className="code mono">{code}</span>
            </p>
            <h1 className="display">No buyers have posted a brief for {code} yet</h1>
            <p className="ban-sub">
              This preview only has sample buyers for {DISTRICTS.map((d) => d.code).join(', ')}. Try one of those, or look
              up another postcode.
            </p>
          </>
        ) : (
          <>
            <h1 className="display">Who is looking to buy where you live?</h1>
            <p className="ban-sub">
              Enter your postcode to see the buyers looking there, with their budgets and what they want. Looking is free
              and doesn&rsquo;t need an account.
            </p>
          </>
        )}
        <Lookup warn={invalid ? 'Enter a UK postcode, like SW11 or SW11 6QT' : undefined} />
        <div className="tries">
          <span>Try</span>
          {DISTRICTS.map((d) => (
            <Link key={d.code} className="try mono" href={`${HERE}?postcode=${d.code}`}>
              {d.code}
            </Link>
          ))}
        </div>
      </Head>
    </section>
  )
}

/* ---------- The buyers looking in one district ---------- */
function Results({ index }: { index: number }) {
  const district = DISTRICTS[index]
  const briefs = useMemo(() => [...district.briefs, ...(MORE_BRIEFS[district.code] ?? [])], [district])

  const [beds, setBeds] = useState('0')
  const [type, setType] = useState('any')
  const [price, setPrice] = useState(0)
  const [selectedId, setSelectedId] = useState(briefs[0].id)
  const [sheet, setSheet] = useState(false)

  // every budget is drawn on one shared scale, so the bars can be compared down the list
  const lo = Math.min(...briefs.map((b) => b.min))
  const hi = Math.max(...briefs.map((b) => b.max))
  const from = Math.floor(lo / 50000) * 50000
  const to = Math.ceil(hi / 50000) * 50000
  const at = (value: number) => ((value - from) / (to - from)) * 100
  const free = briefs.filter((b) => b.position !== 'Property to sell').length

  const shown = briefs.filter((b) => {
    const [bedMin, bedMax] = bedRange(b.beds)
    const n = Number(beds)
    return (
      (n === 0 || (n === 5 ? bedMax >= 5 : bedMin <= n && bedMax >= n)) &&
      (type === 'any' || (type === 'flat') === isFlat(b.type)) &&
      (price === 0 || b.max >= price)
    )
  })
  const filtered = beds !== '0' || type !== 'any' || price !== 0
  const selected = shown.find((b) => b.id === selectedId) ?? shown[0]
  const spot = selected ? SCENES[index].tags[briefs.indexOf(selected) % SCENES[index].tags.length] : [50, 75]

  const clear = () => {
    setBeds('0')
    setType('any')
    setPrice(0)
  }

  // on a phone the brief opens as a sheet over the list
  useEffect(() => {
    if (!sheet) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    const narrow = window.matchMedia('(max-width: 899px)').matches
    if (narrow) document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [sheet])

  return (
    <>
      <section className="mk-head">
        <Head scene={index}>
          <p className="mk-where">
            <span className="code mono">{district.code}</span>
            {district.name}, {district.city}
          </p>
          <h1 className="display">
            {briefs.length} buyers are looking in {district.name}
          </h1>
          <p className="ban-sub">
            Their budgets run from {money(lo)} to {money(hi)}, and {free} of them have nothing to sell first. Pick one to
            read their brief and write to them.
          </p>
          <Lookup initial={district.code} />
        </Head>

      </section>

      <div className="mk-filters glass" role="group" aria-label="Filter buyers">
        <Filter label="Bedrooms" value={beds} onChange={setBeds} options={BEDS} />
        <Filter label="Type" value={type} onChange={setType} options={TYPES} />
        <Filter
          label="Can pay"
          mono={price !== 0}
          value={String(price)}
          onChange={(v) => setPrice(Number(v))}
          options={[['0', 'Any price'], ...PRICES.filter((p) => p <= hi).map((p) => [String(p), money(p)])]}
        />
        <p className="mk-count" aria-live="polite">
          <b className="tnum">{filtered ? `${shown.length} of ${briefs.length}` : briefs.length}</b> buyers
          {filtered && (
            <button type="button" onClick={clear}>
              Clear
            </button>
          )}
        </p>
      </div>

      <section className="mk-body wrap">
        <div className="mk-list">
          <div className="mk-cols" aria-hidden="true">
            <span>Budget</span>
            <span>Looking for</span>
            <span className="mk-axis mono">
              <span>{money(from)}</span>
              <span>{money(to)}</span>
            </span>
            <span>Posted</span>
          </div>

          {shown.length === 0 ? (
            <div className="mk-none">
              <p>No buyers in {district.code} match those filters</p>
              <button type="button" className="btn btn-quiet btn-sm" onClick={clear}>
                Clear filters
              </button>
            </div>
          ) : (
            <ul>
              {shown.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    className="m-row"
                    aria-pressed={b.id === selected.id}
                    onClick={() => {
                      setSelectedId(b.id)
                      setSheet(true)
                    }}
                  >
                    <span className="m-row-budget">
                      <b className="display tnum">{range(b.min, b.max)}</b>
                      <small>{b.position}</small>
                    </span>
                    <span className="m-row-want">
                      <span>
                        {b.beds} · {b.type}
                      </span>
                      <small>{b.note}</small>
                    </span>
                    <span className="m-row-bar" aria-hidden="true">
                      <span className="m-bar">
                        <i style={{ left: `${at(b.min)}%`, width: `${at(b.max) - at(b.min)}%` }} />
                        {price !== 0 && <u style={{ left: `${at(price)}%` }} />}
                      </span>
                      <span className="m-row-codes">
                        {b.areas.map((a) => (
                          <span key={a} className="mono">
                            {a}
                          </span>
                        ))}
                      </span>
                    </span>
                    <span className="m-row-when">{b.posted}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="mk-foot">
            Buying, not selling?{' '}
            <Link href="/buy">Post a brief of your own</Link>
          </p>
        </div>

        {selected && (
          <>
            <div className={`mk-scrim${sheet ? ' is-open' : ''}`} onClick={() => setSheet(false)} aria-hidden="true" />
            <aside className={`m-detail${sheet ? ' is-open' : ''}`} aria-label="Buyer's brief">
              <button type="button" className="m-close" onClick={() => setSheet(false)} aria-label="Close">
                <X size={18} strokeWidth={1.5} />
              </button>

              {/* a window onto the district's streets, with this buyer standing on one of the roofs */}
              <div className="m-photo" aria-hidden="true">
                <img
                  src={`/preview/${SCENES[index].photo}-1440.jpg`}
                  alt=""
                  loading="lazy"
                  style={{ transform: `translate(${-spot[0]}%, ${-spot[1]}%)` }}
                />
                <span className="tag is-active is-static" key={selected.id}>
                  <span className="tag-body mono">
                    {money(selected.max)}
                    <small>{selected.beds}</small>
                  </span>
                </span>
              </div>

              <div className="m-body" key={selected.id}>
                <div className="m-meta">
                  {selected.areas.map((a) => (
                    <span key={a} className="code mono">
                      {a}
                    </span>
                  ))}
                  <span className="m-when">Posted {selected.posted.toLowerCase()}</span>
                </div>
                <div className="m-budget display tnum">{range(selected.min, selected.max)}</div>
                <div className="m-kind">
                  {selected.beds} · {selected.type} · {selected.position}
                </div>
                <p className="m-note">&ldquo;{selected.note}&rdquo;</p>
                <Compose />
              </div>
            </aside>
          </>
        )}
      </section>
    </>
  )
}

/** The message form. In this preview it sends nothing. */
export function Compose() {
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="m-sent">
        <p>
          <b>Nothing was sent.</b> This is a design preview with sample buyers, so the message stops here.
        </p>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setSent(false)}>
          Back to the message
        </button>
      </div>
    )
  }

  return (
    <form
      className="m-compose"
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
    >
      <label>
        <span>Message this buyer</span>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell them about your home: where it is, how many bedrooms, and when you might sell"
        />
      </label>
      <label>
        <span>Your email address</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      </label>
      <div className="m-send">
        <p>Used to connect you with this buyer</p>
        <button className="btn btn-ink" type="submit">
          Send message
        </button>
      </div>
    </form>
  )
}

function Filter({
  label,
  value,
  onChange,
  options,
  mono,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: string[][]
  mono?: boolean
}) {
  const text = options.find(([v]) => v === value)?.[1] ?? value
  return (
    <label className="mk-filter" data-set={value !== options[0][0]}>
      <span className="mk-filter-label">{label}</span>
      <span className={`mk-filter-value${mono ? ' mono' : ''}`} aria-hidden="true">
        {text}
        <ChevronDown size={14} strokeWidth={1.75} />
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Preview-only: jump between the sample districts and the page's other states. */
function PreviewBar({ code }: { code?: string }) {
  return (
    <>
      <PreviewChip note="Design preview, sample data" />
      <nav id="nf-options" className="switch glass" aria-label="Preview states">
      <span className="switch-note">Design preview, sample data</span>
      {DISTRICTS.map((d) => (
        <Link key={d.code} className="switch-opt mono" href={`${HERE}?postcode=${d.code}`} aria-current={code === d.code ? 'true' : undefined}>
          {d.code}
        </Link>
      ))}
      <Link className="switch-opt" href={HERE} aria-current={code ? undefined : 'true'}>
        Empty
      </Link>
      <Link className="switch-link" href="/">
        Landing page
      </Link>
      </nav>
    </>
  )
}
