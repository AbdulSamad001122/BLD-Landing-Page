import { logos } from '../copy.jsx'

/*
 * "Our Add1Zero Method Has Closed:" — client logos in a slow, endless marquee.
 * Label and "and more" are the doc's words, unchanged; each logo's alt text is the doc's company name.
 * Logos: transparent SVGs in /public/logos (Wikimedia Commons / Wikipedia; Avalara from avalara.com).
 */

// bump when a logo file changes, so browsers don't keep showing a cached old copy
const LOGO_VERSION = 2

// file in /public/logos + optical size tweak so wide wordmarks and logos with a big mark look balanced
const LOGO_FILES = {
  Nasdaq: { file: 'nasdaq.svg', scale: 1 },
  Meta: { file: 'meta.svg', scale: 1 },
  'Siemens Energy': { file: 'siemens-energy.svg', scale: 1.15 },
  Autodesk: { file: 'autodesk.svg', scale: 0.8 },
  Snowflake: { file: 'snowflake.svg', scale: 1 },
  'General Dynamics': { file: 'general-dynamics.svg', scale: 0.62 },
  Tyson: { file: 'tyson.svg', scale: 1.5 },
  Skanska: { file: 'skanska.svg', scale: 0.8 },
  Avalara: { file: 'avalara.svg', scale: 1 },
  Alibaba: { file: 'alibaba.svg', scale: 0.95 },
  NGINX: { file: 'nginx.svg', scale: 0.9 },
  ServiceNow: { file: 'servicenow.svg', scale: 0.9 },
}

function Logo({ name, hidden = false }) {
  const meta = LOGO_FILES[name]
  return (
    <img
      className="clogo"
      src={`/logos/${meta.file}?v=${LOGO_VERSION}`}
      alt={hidden ? '' : name}
      aria-hidden={hidden || undefined}
      style={{ '--s': meta.scale }}
      decoding="async"
    />
  )
}

export default function LogoStrip() {
  // two identical runs so the loop is seamless; the copy is hidden from screen readers
  const run = (hidden) => (
    <div className="lmq__run" aria-hidden={hidden || undefined}>
      {logos.names.map((n) => <Logo key={n} name={n} hidden={hidden} />)}
    </div>
  )
  return (
    <section className="logos" aria-label={logos.label}>
      <div className="container">
        <p className="logos__label">{logos.label}</p>
      </div>
      <div className="lmq">
        <div className="lmq__track">{run(false)}{run(true)}</div>
      </div>
      <p className="logos__more">{logos.more}</p>
    </section>
  )
}
