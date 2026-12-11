'use client'

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { BUYER_OPTIONS, DISTRICTS, money, range } from './data'
import PreviewChip from './PreviewChip'
import { SCENES, type Spots } from './scenes'

type Mode = 'seller' | 'buyer'
export type Variant = 'morning' | 'model' | 'question' | 'map'

const VARIANTS: [Variant, string][] = [
  ['morning', 'Morning'],
  ['model', 'Model'],
  ['question', 'Question'],
  ['map', 'Map'],
]

const OUTWARD = /^([A-Z]{1,2}[0-9][A-Z0-9]?)(\s*[0-9][A-Z]{2})?$/
const CODES = DISTRICTS.map((d) => d.code).join(', ')

/**
 * Where the buyer tags stand, as a percentage of the picture: [x, y, x on small screens, y on small screens].
 * Each one is planted on a rooftop, so it follows the picture at any size. A tag with no small-screen
 * position is left out there. The first is the brief that is selected when the page loads.
 */
const MODEL_TAGS: Spots = [
  [40.5, 33, 40.5, 33],
  [30, 17, 30, 17],
  [17.5, 54, 27, 62],
  [70, 9.5, 0, 0],
  [38.5, 78, 0, 0],
]

/** How long each district stays up while the banner is touring on its own. */
const TOUR_MS = 6500

/** The banner options, with a switch to flip between them. `children` is the original map banner. */
export default function HeroSwitch({ variant, children }: { variant: Variant; children?: React.ReactNode }) {
  return (
    <>
      {variant === 'map' ? children : <Banner key={variant} variant={variant} />}

      <PreviewChip note="Design preview, sample data" />
      <nav id="nf-options" className="switch glass" aria-label="Banner option">
        <span className="switch-note">Design preview, sample data</span>
        {VARIANTS.map(([id, label], i) => (
          <Link
            key={id}
            className="switch-opt"
            href={`/?hero=${id}`}
            aria-current={variant === id ? 'true' : undefined}
            onClick={() => window.scrollTo({ top: 0 })}
          >
            <span className="mono">{i + 1}</span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  )
}

function Banner({ variant }: { variant: Exclude<Variant, 'map'> }) {
  const [mode, setMode] = useState<Mode>('seller')
  const [districtIndex, setDistrictIndex] = useState(0)
  const [briefIndex, setBriefIndex] = useState(0)
  const [query, setQuery] = useState(variant === 'question' ? DISTRICTS[0].code : '')
  const [hint, setHint] = useState<{ text: string; warn?: boolean } | null>(null)
  const [beds, setBeds] = useState('3 bed')
  const [kind, setKind] = useState('terraced house')
  const [budget, setBudget] = useState(750000)

  // Morning tours the sample districts by itself until the visitor touches anything.
  const [touring, setTouring] = useState(variant === 'morning')
  const [warm, setWarm] = useState(false)
  const [tourTick, setTourTick] = useState(0)
  const frame = useRef<HTMLDivElement>(null)

  const district = DISTRICTS[districtIndex]
  const brief = district.briefs[briefIndex]
  const count = district.briefs.length

  useEffect(() => {
    document.querySelector('.nfp')?.setAttribute('data-mode', mode)
  }, [mode])

  // The other districts' photographs are fetched once the first one is up, so they don't slow the page down.
  useEffect(() => {
    if (variant !== 'morning') return
    const id = window.setTimeout(() => setWarm(true), 1200)
    return () => window.clearTimeout(id)
  }, [variant])

  useEffect(() => {
    if (!touring) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTouring(false)
      return
    }
    const id = window.setTimeout(() => {
      const next = (districtIndex + 1) % DISTRICTS.length
      const photo = frame.current?.querySelectorAll<HTMLImageElement>('.ban-a-photo')[next]
      // Wait a beat if the tab is hidden, the banner is scrolled away or the next photograph isn't in yet.
      if (document.hidden || window.scrollY > 240 || !photo?.complete || !photo.naturalWidth) {
        setTourTick((t) => t + 1)
        return
      }
      setDistrictIndex(next)
      setBriefIndex(0)
    }, TOUR_MS)
    return () => window.clearTimeout(id)
  }, [touring, districtIndex, tourTick])

  const goTo = (index: number) => {
    setTouring(false)
    setDistrictIndex(index)
    setBriefIndex(0)
    setHint(null)
  }

  const pickBrief = (index: number) => {
    setTouring(false)
    setBriefIndex(index)
  }

  const pickMode = (next: Mode) => {
    setTouring(false)
    setMode(next)
  }

  /** Returns true when the text is a district this preview has sample buyers for. */
  const lookUp = (text: string, strict: boolean) => {
    const match = text.trim().toUpperCase().match(OUTWARD)
    if (!match) {
      if (strict) setHint({ text: 'Enter a UK postcode, like SW11 or SW11 6QT', warn: true })
      return false
    }
    const index = DISTRICTS.findIndex((d) => d.code === match[1])
    if (index === -1) {
      setHint({ text: `This preview only has sample buyers for ${CODES}` })
      return false
    }
    goTo(index)
    return true
  }

  const onSearch = (event: React.FormEvent) => {
    event.preventDefault()
    lookUp(query, true)
  }

  const step = (by: number) => {
    setTouring(false)
    setBriefIndex((i) => (i + by + count) % count)
  }
  const kindLabel = kind.charAt(0).toUpperCase() + kind.slice(1)
  // what was picked in the sentence goes along, so it isn't asked for twice
  const briefHref = `/buy?beds=${Number.parseInt(beds, 10)}&type=${/flat/.test(kind) ? 'flat' : 'house'}&area=${district.code}&max=${budget}`

  const seg = (
    <div className="seg glass" role="tablist" aria-label="I am" data-mode={mode}>
      <span className="seg-thumb" aria-hidden="true" />
      <button type="button" role="tab" aria-selected={mode === 'seller'} onClick={() => pickMode('seller')}>
        Selling
      </button>
      <button type="button" role="tab" aria-selected={mode === 'buyer'} onClick={() => pickMode('buyer')}>
        Buying
      </button>
    </div>
  )

  const tries = (
    <div className="tries">
      <span>Try</span>
      {DISTRICTS.map((d, i) => (
        <button
          key={d.code}
          type="button"
          className={`try mono${touring && i === districtIndex ? ' is-timed' : ''}`}
          aria-pressed={i === districtIndex}
          onClick={() => {
            goTo(i)
            if (variant === 'question') setQuery(d.code)
          }}
        >
          {d.code}
        </button>
      ))}
    </div>
  )

  const picks = (
    <>
      I&rsquo;m looking for a{' '}
      <Pick label="Bedrooms" value={beds} onChange={setBeds} options={BUYER_OPTIONS.beds.map((v) => [v, v])} />{' '}
      <Pick label="Property type" value={kind} onChange={setKind} options={BUYER_OPTIONS.type.map((v) => [v, v])} /> in{' '}
      <Pick
        label="Postcode district"
        mono
        value={district.code}
        onChange={(code) => {
          goTo(DISTRICTS.findIndex((d) => d.code === code))
          setQuery(code)
        }}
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
    </>
  )

  /* ---------- 3. Question: the headline is the search, the answer is a hand of briefs ---------- */
  if (variant === 'question') {
    return (
      <section className="ban ban-q" id="top">
        <div className="ban-center">
          {seg}
          {mode === 'seller' ? (
            <>
              <h1 className="display">
                Who wants to buy a home in{' '}
                <span className="q-field">
                  <input
                    className="mono"
                    aria-label="Your postcode district"
                    value={query}
                    maxLength={8}
                    spellCheck={false}
                    autoComplete="postal-code"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    enterKeyHint="search"
                    onChange={(e) => {
                      const next = e.target.value.toUpperCase()
                      setQuery(next)
                      setHint(null)
                      if (next.trim().length >= 3) lookUp(next, false)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') lookUp(query, true)
                    }}
                  />
                </span>
                ?
              </h1>
              <p className="ban-sub">
                Buyers post what they want and what they&rsquo;ll pay. Type your postcode into the question to see who is
                looking near you.
              </p>
              {tries}
              <p className={`hint${hint?.warn ? ' is-warn' : ''}`} aria-live="polite">
                {hint ? hint.text : `${district.buyers} buyers looking in ${district.name}, ${district.city}`}
              </p>
            </>
          ) : (
            <>
              <h1 className="display q-sentence">{picks}</h1>
              <p className="ban-sub">
                That sentence is your brief. Post it and homeowners nearby can see it and get in touch before they list
                anywhere.
              </p>
            </>
          )}
        </div>

        {mode === 'seller' ? (
          <>
            <div className="fan" key={district.code}>
              {district.briefs.map((b, i) => {
                const slot = ((i - briefIndex + count + 2) % count) - 2
                return (
                  <article
                    key={b.id}
                    className="qcard"
                    data-slot={slot}
                    aria-hidden={slot !== 0}
                    onClick={slot !== 0 ? () => setBriefIndex(i) : undefined}
                  >
                    <div className="qcard-head">
                      {b.areas.map((a) => (
                        <span key={a} className="code mono">
                          {a}
                        </span>
                      ))}
                      <span className="qcard-when">{b.posted}</span>
                    </div>
                    <div className="brief-budget display tnum">{range(b.min, b.max)}</div>
                    <div className="brief-kind">
                      {b.beds} · {b.type}
                    </div>
                    <p className="brief-note">&ldquo;{b.note}&rdquo;</p>
                    <div className="qcard-foot">
                      <span>{b.position}</span>
                      <Link className="btn btn-ink btn-sm" href={`/market?postcode=${district.code}`} tabIndex={slot === 0 ? 0 : -1}>
                        Message
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
            <div className="fan-nav">
              <Pager index={briefIndex} count={count} step={step} />
            </div>
          </>
        ) : (
          <div className="fan is-single">
            <article className="qcard" data-slot="0" key={`${district.code}-${beds}-${kind}-${budget}`}>
              <div className="qcard-head">
                <span className="code mono">{district.code}</span>
                <span className="qcard-when">Your brief</span>
              </div>
              <div className="brief-budget display tnum">Up to {money(budget)}</div>
              <div className="brief-kind">
                {beds} · {kindLabel}
              </div>
              <p className="brief-note" style={{ color: 'var(--ink-3)' }}>
                Add a few lines in your own words when you post: who is moving, your timing, what matters most.
              </p>
              <div className="qcard-foot">
                <span>Your email stays hidden</span>
                <Link className="btn btn-ink btn-sm" href={briefHref}>
                  Post your brief
                </Link>
              </div>
            </article>
          </div>
        )}
      </section>
    )
  }

  /* ---------- 1. Morning and 2. Model: a picture of real streets, with buyers standing on them ---------- */
  const center = (
    <div className="ban-center">
      {seg}
      {mode === 'seller' ? (
        <>
          <h1 className="display">Your buyer is already looking</h1>
          <p className="ban-sub">
            Buyers post what they want and what they&rsquo;ll pay. Enter your postcode to see who is looking near you, then
            message them directly.
          </p>
          <form className="search glass" onSubmit={onSearch} role="search">
            <label className="search-field">
              <MapPin size={18} strokeWidth={1.5} aria-hidden="true" />
              <span className="sr">Your postcode</span>
              <input
                value={query}
                onFocus={() => setTouring(false)}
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
          {tries}
          <p className={`hint${hint?.warn ? ' is-warn' : ''}`} aria-live="polite">
            {hint ? hint.text : `${district.buyers} buyers looking in ${district.name}, ${district.city}`}
          </p>
        </>
      ) : (
        <>
          <h1 className="display">Let homeowners come to you</h1>
          <p className="ban-sub">
            Post a brief with your budget, bedrooms and the postcodes you&rsquo;d live in. Homeowners nearby can see it and
            get in touch before they list anywhere.
          </p>
          <div className="sentence glass">
            <p>{picks}</p>
          </div>
        </>
      )}
    </div>
  )

  const spots = variant === 'morning' ? SCENES[districtIndex].tags : MODEL_TAGS

  const tags = (
    <div className="tags" key={`${district.code}-${mode}`}>
      {mode === 'seller' ? (
        district.briefs.map((b, i) => {
          const [x, y, mx, my] = spots[i]
          return (
            <button
              key={b.id}
              type="button"
              className={`tag${i === briefIndex ? ' is-active' : ''}${mx ? '' : ' is-wide-only'}`}
              style={{ '--x': `${x}%`, '--y': `${y}%`, '--mx': `${mx}%`, '--my': `${my}%`, animationDelay: `${0.35 + i * 0.07}s` } as React.CSSProperties}
              onClick={() => pickBrief(i)}
              aria-label={`Buyer looking for a ${b.beds} ${b.type.toLowerCase()}, ${range(b.min, b.max)}`}
              aria-pressed={i === briefIndex}
            >
              <span className="tag-body glass mono">
                {money(b.max)}
                <small>{b.beds}</small>
              </span>
            </button>
          )
        })
      ) : (
        <span
          className="tag is-yours"
          style={{ '--x': `${spots[0][0]}%`, '--y': `${spots[0][1]}%`, '--mx': `${spots[0][2]}%`, '--my': `${spots[0][3]}%`, animationDelay: '0.3s' } as React.CSSProperties}
          aria-hidden="true"
        >
          <span className="tag-body mono">
            Your brief
            <small>up to {money(budget)}</small>
          </span>
        </span>
      )}
    </div>
  )

  const strip = (
    <aside className="strip glass" aria-label={mode === 'seller' ? `Buyers looking in ${district.code}` : 'Your brief'}>
      {mode === 'seller' ? (
        <>
          <div className="strip-main" key={brief.id}>
            <div className="strip-top">
              <span className="strip-budget display tnum">{range(brief.min, brief.max)}</span>
              <span className="strip-kind">
                {brief.beds} · {brief.type} · {brief.position}
              </span>
            </div>
            <p className="strip-note">&ldquo;{brief.note}&rdquo;</p>
          </div>
          <div className="strip-actions">
            <Pager index={briefIndex} count={count} step={step} />
            <Link className="btn btn-ink" href={`/market?postcode=${district.code}`}>
              Message this buyer
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="strip-main" key={`${district.code}-${beds}-${kind}-${budget}`}>
            <div className="strip-top">
              <span className="strip-budget display tnum">Up to {money(budget)}</span>
              <span className="strip-kind">
                {beds} · {kindLabel} · {district.code}
              </span>
            </div>
            <p className="strip-note">This is how homeowners will see it. Your name and email are never shown</p>
          </div>
          <div className="strip-actions">
            <Link className="btn btn-ink" href={briefHref}>
              Post your brief
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </aside>
  )

  if (variant === 'morning') {
    return (
      <section className="ban ban-a" id="top">
        <div className="ban-a-frame" ref={frame}>
          {SCENES.map((scene, i) => (
            <div
              key={scene.photo}
              className="ban-a-scene"
              data-on={i === districtIndex}
              style={{ '--shift': scene.shift } as React.CSSProperties}
            >
              {(i === 0 || warm) && (
                <img
                  className="ban-a-photo"
                  src={`/preview/${scene.photo}.jpg`}
                  srcSet={`/preview/${scene.photo}-1440.jpg 1440w, /preview/${scene.photo}.jpg 2560w`}
                  sizes="(max-width: 1099px) 1500px, 110vw"
                  alt=""
                />
              )}
              {i === districtIndex && tags}
            </div>
          ))}
          <div className="ban-a-veil" />
          {center}
        </div>
        {strip}
      </section>
    )
  }

  return (
    <section className="ban ban-b" id="top">
      {center}
      <div className="ban-b-wrap">
        <div className="ban-b-stage">
          <img src="/preview/hero-model.webp" width={1736} height={970} alt="" />
          {tags}
        </div>
        {strip}
      </div>
    </section>
  )
}

function Pager({ index, count, step }: { index: number; count: number; step: (by: number) => void }) {
  return (
    <div className="pager">
      <button type="button" onClick={() => step(-1)} aria-label="Previous buyer">
        <ChevronLeft size={18} strokeWidth={1.5} />
      </button>
      <span className="mono">
        {index + 1}/{count}
      </span>
      <button type="button" onClick={() => step(1)} aria-label="Next buyer">
        <ChevronRight size={18} strokeWidth={1.5} />
      </button>
    </div>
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
  // In the headline, the box is sized by the chosen words, with the real select laid invisibly over it.
  const text = options.find(([v]) => v === value)?.[1] ?? value
  return (
    <span className="pick">
      <span className={`pick-text${mono ? ' mono' : ''}`} aria-hidden="true">
        {text}
      </span>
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
