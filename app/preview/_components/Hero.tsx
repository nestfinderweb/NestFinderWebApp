'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Home, MapPin } from 'lucide-react'
import { BUYER_OPTIONS, DISTRICTS, money, range } from './data'
import { MAP_H, MAP_W } from './CityMap'

type Mode = 'seller' | 'buyer'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Closed, rounded outline through a rough polygon. */
function blob(points: [number, number][], ox: number, oy: number) {
  const p = points.map(([x, y]) => [ox + x, oy + y])
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = mid(p[p.length - 1], p[0])
  let d = `M${start[0]} ${start[1]}`
  for (let i = 0; i < p.length; i++) {
    const m = mid(p[i], p[(i + 1) % p.length])
    d += `Q${p[i][0]} ${p[i][1]} ${m[0]} ${m[1]}`
  }
  return d + 'Z'
}

const HOMES: [number, number][] = [[-230, -95], [-150, 120], [60, 170], [245, 40], [170, -150], [-40, -175]]
const OUTWARD = /^([A-Z]{1,2}[0-9][A-Z0-9]?)(\s*[0-9][A-Z]{2})?$/

export default function Hero({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>('seller')
  const [districtIndex, setDistrictIndex] = useState(0)
  const [briefIndex, setBriefIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [hint, setHint] = useState<{ text: string; warn?: boolean } | null>(null)
  const [beds, setBeds] = useState('3 bed')
  const [kind, setKind] = useState('terraced house')
  const [budget, setBudget] = useState(750000)
  const [ready, setReady] = useState(false)

  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  const district = DISTRICTS[districtIndex]
  const brief = district.briefs[briefIndex]

  // Keep the map's focus point centred on the free area between the copy and the card.
  useIsoLayoutEffect(() => {
    const hero = heroRef.current
    const stage = stageRef.current
    if (!hero || !stage) return
    const place = () => {
      const inner = stage.offsetParent as HTMLElement | null
      const w = stage.offsetWidth
      const h = stage.offsetHeight
      const zoom = parseFloat(getComputedStyle(hero).getPropertyValue('--zoom')) || 1
      // pins sit up to 215px either side of the focus and 150px above and below it
      const spread = Math.max(0.42, Math.min(1, (w / 2 - 64) / (215 * zoom), (h - 64) / (300 * zoom)))
      hero.style.setProperty('--spread', spread.toFixed(3))
      hero.style.setProperty('--ax', `${Math.round((inner?.offsetLeft ?? 0) + stage.offsetLeft + w / 2)}px`)
      hero.style.setProperty('--ay', `${Math.round((inner?.offsetTop ?? 0) + stage.offsetTop + h / 2 + 20)}px`)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(hero)
    observer.observe(stage)
    const id = requestAnimationFrame(() => setReady(true))
    return () => {
      observer.disconnect()
      cancelAnimationFrame(id)
    }
  }, [])

  // The page shell reads the mode to switch the accent from park green to water blue.
  useEffect(() => {
    document.querySelector('.nfp')?.setAttribute('data-mode', mode)
  }, [mode])

  const outlines = useMemo(() => DISTRICTS.map((d) => blob(d.outline, d.fx, d.fy)), [])

  const goTo = (index: number) => {
    setDistrictIndex(index)
    setBriefIndex(0)
    setHint(null)
  }

  const onSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const match = query.trim().toUpperCase().match(OUTWARD)
    if (!match) {
      setHint({ text: 'Enter a UK postcode, like SW11 or SW11 6QT', warn: true })
      return
    }
    const index = DISTRICTS.findIndex((d) => d.code === match[1])
    if (index === -1) {
      setHint({ text: `This preview only has sample buyers for ${DISTRICTS.map((d) => d.code).join(', ')}` })
      return
    }
    goTo(index)
  }

  const step = (by: number) => setBriefIndex((i) => (i + by + district.briefs.length) % district.briefs.length)
  const at = (dx: number, dy: number) => ({
    left: `calc(${district.fx}px + ${dx}px * var(--spread))`,
    top: `calc(${district.fy}px + ${dy}px * var(--spread))`,
  })

  return (
    <section className="hero" ref={heroRef} id="top">
      <div className="hero-map">
        <div
          className={`map-plane${ready ? ' is-ready' : ''}`}
          style={{ transform: `scale(var(--zoom)) translate(${-district.fx}px, ${-district.fy}px)` }}
        >
          {children}

          <svg className="map-overlay" width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden="true">
            {outlines.map((d, i) => (
              <path
                key={DISTRICTS[i].code}
                d={d}
                className={`district-shape${i === districtIndex ? ' is-on' : ''}`}
                style={{ transformOrigin: `${DISTRICTS[i].fx}px ${DISTRICTS[i].fy}px` }}
              />
            ))}
            {mode === 'buyer' && (
              <g key={`rings-${district.code}`}>
                <circle className="ring" cx={district.fx} cy={district.fy} r={90} />
                <circle className="ring" cx={district.fx} cy={district.fy} r={170} style={{ animationDelay: '0.15s' }} />
              </g>
            )}
          </svg>

          <span
            key={`label-${district.code}`}
            className="map-label mono"
            style={{ left: `calc(${district.fx}px - 150px * var(--spread))`, top: `calc(${district.fy}px + 244px * var(--spread))`, animation: 'nfp-fade 0.6s var(--ease) 0.5s backwards' }}
            aria-hidden="true"
          >
            {district.name.toUpperCase()}
            <small>
              {district.city} · {district.coords}
            </small>
          </span>

          {mode === 'seller' &&
            district.briefs.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={`pin${i === briefIndex ? ' is-active' : ''}`}
                style={{ ...at(b.dx, b.dy), animationDelay: `${0.45 + i * 0.07}s` }}
                onClick={() => setBriefIndex(i)}
                aria-label={`Buyer looking for a ${b.beds} ${b.type.toLowerCase()}, ${range(b.min, b.max)}`}
                aria-pressed={i === briefIndex}
              >
                <span className="pin-body glass mono">
                  {money(b.max)}
                  <small>{b.beds}</small>
                </span>
              </button>
            ))}

          {mode === 'buyer' && (
            <>
              {HOMES.map(([dx, dy], i) => (
                <span
                  key={`${district.code}-home-${i}`}
                  className="home-dot glass"
                  style={{ ...at(dx, dy), animationDelay: `${0.5 + i * 0.08}s` }}
                  aria-hidden="true"
                >
                  <Home size={14} strokeWidth={1.75} />
                </span>
              ))}
              <span key={`${district.code}-yours`} className="pin is-yours" style={{ ...at(0, 0), animationDelay: '0.4s' }} aria-hidden="true">
                <span className="pin-body mono">
                  Your brief
                  <small>up to {money(budget)}</small>
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      <div className="hero-fog" />

      <div className="hero-inner">
        <div className="hero-copy">
          <div className="seg glass" role="tablist" aria-label="I am" data-mode={mode}>
            <span className="seg-thumb" aria-hidden="true" />
            <button type="button" role="tab" aria-selected={mode === 'seller'} onClick={() => setMode('seller')}>
              Selling
            </button>
            <button type="button" role="tab" aria-selected={mode === 'buyer'} onClick={() => setMode('buyer')}>
              Buying
            </button>
          </div>

          {mode === 'seller' ? (
            <>
              <h1 className="display">Your buyer is already looking</h1>
              <p className="hero-sub">
                On NestFinder, buyers post what they want and what they&rsquo;ll pay. Enter your postcode to see who is
                looking near you, then message them directly. No listing, no portal, no board outside.
              </p>

              <form className="search glass" onSubmit={onSearch} role="search">
                <label className="search-field">
                  <MapPin size={18} strokeWidth={1.5} aria-hidden="true" />
                  <span className="sr">Your postcode</span>
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      if (hint) setHint(null)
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

              <div className="tries">
                <span>Try</span>
                {DISTRICTS.map((d, i) => (
                  <button key={d.code} type="button" className="try mono" aria-pressed={i === districtIndex} onClick={() => goTo(i)}>
                    {d.code}
                  </button>
                ))}
              </div>
              <p className={`hint${hint?.warn ? ' is-warn' : ''}`} aria-live="polite">
                {hint ? hint.text : 'Free to browse. No account needed to look'}
              </p>
            </>
          ) : (
            <>
              <h1 className="display">Let homeowners come to you</h1>
              <p className="hero-sub">
                Post a brief with your budget, bedrooms and the postcodes you&rsquo;d live in. Homeowners nearby can see it
                and get in touch before they list anywhere.
              </p>

              <div className="sentence glass">
                <p>
                  I&rsquo;m looking for a{' '}
                  <Pick label="Bedrooms" value={beds} onChange={setBeds} options={BUYER_OPTIONS.beds.map((v) => [v, v])} />{' '}
                  <Pick label="Property type" value={kind} onChange={setKind} options={BUYER_OPTIONS.type.map((v) => [v, v])} /> in{' '}
                  <Pick
                    label="Postcode district"
                    mono
                    value={district.code}
                    onChange={(code) => goTo(DISTRICTS.findIndex((d) => d.code === code))}
                    options={DISTRICTS.map((d) => [d.code, d.code])}
                  />{' '}
                  for up to{' '}
                  <Pick
                    label="Budget"
                    mono
                    value={String(budget)}
                    onChange={(v) => setBudget(Number(v))}
                    options={BUYER_OPTIONS.budget.map((v) => [String(v), money(v)])}
                  />
                </p>
                <div className="sentence-foot">
                  <Link className="btn btn-ink" href="/buy">
                    Post your brief
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <p className="hint">Your email stays hidden until you reply to someone</p>
            </>
          )}
        </div>

        <div className="hero-stage" ref={stageRef} aria-hidden="true" />

        <aside className="brief glass" aria-label={mode === 'seller' ? `Buyers looking in ${district.code}` : 'Your brief'}>
          <div className="brief-head">
            <span className="code mono">{district.code}</span>
            <span>{district.name}</span>
            <span className="brief-count">
              {mode === 'seller' ? `${district.buyers} buyers looking` : 'Your brief'}
            </span>
          </div>

          {mode === 'seller' ? (
            <>
              <div className="brief-body" key={brief.id}>
                <div className="brief-budget display tnum">{range(brief.min, brief.max)}</div>
                <div className="brief-kind">
                  {brief.beds} · {brief.type}
                </div>
                <div className="brief-areas">
                  {brief.areas.map((a) => (
                    <span key={a} className="code mono">
                      {a}
                    </span>
                  ))}
                </div>
                <p className="brief-note">&ldquo;{brief.note}&rdquo;</p>
                <div className="brief-meta">
                  {brief.position} · Posted {brief.posted.toLowerCase()}
                </div>
              </div>
              <div className="brief-actions">
                <Link className="btn btn-ink" href={`/quiz?postcode=${district.code}`}>
                  Message this buyer
                </Link>
                <div className="pager">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous buyer">
                    <ChevronLeft size={18} strokeWidth={1.5} />
                  </button>
                  <span className="mono">
                    {briefIndex + 1}/{district.briefs.length}
                  </span>
                  <button type="button" onClick={() => step(1)} aria-label="Next buyer">
                    <ChevronRight size={18} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <p className="brief-foot">Sample briefs, shown for this design preview</p>
            </>
          ) : (
            <>
              <div className="brief-body" key={`${district.code}-${beds}-${kind}-${budget}`}>
                <div className="brief-budget display tnum">Up to {money(budget)}</div>
                <div className="brief-kind">
                  {beds} · {kind.charAt(0).toUpperCase() + kind.slice(1)}
                </div>
                <div className="brief-areas">
                  <span className="code mono">{district.code}</span>
                </div>
                <p className="brief-note" style={{ color: 'var(--ink-3)' }}>
                  Add a few lines in your own words when you post: who is moving, your timing, what matters most.
                </p>
                <div className="brief-meta">Shown to homeowners who look up {district.code}</div>
              </div>
              <div className="brief-actions">
                <Link className="btn btn-ink" href="/buy">
                  Post this brief
                </Link>
              </div>
              <p className="brief-foot">This is how homeowners will see it. Your name and email are never shown</p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

function Pick({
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
  return (
    <span className="pick">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={mono ? 'mono' : undefined}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
      <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
    </span>
  )
}
