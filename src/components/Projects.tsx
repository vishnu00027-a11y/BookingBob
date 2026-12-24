import type { JobId } from '../lib/store'
import BobMark from './BobMark'
import Clip from './Clip'

type Project = {
  id: string
  name: string
  line: string
  /** what Bob does beside it (JOBS in three/BobStage.tsx) */
  job: JobId
  /** a recording from /public/work, or stills where there is none */
  clip?: string
  stills?: { file: string; alt: string }[]
  shows: string
  idea: string
  does: string[]
  /** heading over `built`, where it isn't "How it’s built" */
  builtTitle?: string
  built: string
  tech: string[]
  links: { label: string; href: string }[]
  note?: string
}

/** Projects we are working on now, that people can already try and that we may show. */
const PROJECTS: Project[] = [
  {
    id: 'worksquare',
    name: 'WorkSquare',
    line: 'A job search with a community built in.',
    job: 'desk',
    clip: 'worksquare',
    shows: 'Scrolling through the WorkSquare website',
    idea: 'Most job boards stop at the listing. WorkSquare brings the open roles, the people talking about them and the interview practice together in one place.',
    does: [
      'Search by job title, skill, company, location or remote work',
      'Skill communities, and a discussion on every job',
      'Karma, a reputation people earn by helping others',
      'Free interview practice with an AI you talk to',
      'Job posts, applications and direct messages for employers',
    ],
    built:
      'One Next.js app runs both the website and everything behind it. Supabase looks after the database and sign-in, Google Gemini powers the interview practice, and Capacitor brings the same product to Android.',
    tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Google Gemini', 'Capacitor', 'Vercel'],
    links: [
      { label: 'Visit WorkSquare', href: 'https://www.worksquare.co/' },
      { label: 'Get the Android App', href: 'https://play.google.com/store/apps/details?id=com.worksquare.app' },
    ],
  },
  {
    id: 'documento',
    name: 'Documento',
    line: 'PDFs, documents, notes and to-dos in one calm app.',
    job: 'point',
    stills: [
      { file: 'documento-1', alt: 'Documento opens Word, Excel, PDF, text and image files' },
      { file: 'documento-2', alt: 'Notes, to-dos, scans and files together on one screen' },
      { file: 'documento-3', alt: 'PDF tools: fill and sign, combine, compress and export' },
      { file: 'documento-4', alt: 'A to-do list and a voice note' },
      { file: 'documento-5', alt: 'Settings with light, dark and automatic themes' },
    ],
    shows: '',
    idea: 'Signing a form or fixing a PDF shouldn’t mean handing it to a website first. Documento does the work on the phone itself, and nobody needs an account.',
    does: [
      'Read, edit, fill in and sign PDFs',
      'Combine, compress, crop and password-protect them',
      'Open and edit Word, Excel, text and image files',
      'Scan paper with the camera',
      'Notes, to-do lists and voice notes beside the files',
    ],
    builtTitle: 'The tech underneath',
    built:
      'The app is written in Kotlin with a Jetpack Compose interface, on top of a fast document engine in Rust. Kotlin Multiplatform holds the file and settings code that Android and iOS can share, and Google Play Billing takes care of subscriptions.',
    tech: ['Kotlin', 'Jetpack Compose', 'Kotlin Multiplatform', 'Rust', 'Google Play Billing', 'Google AdMob'],
    links: [{ label: 'See It on Google Play', href: 'https://play.google.com/store/apps/details?id=com.shivanktech.documento' }],
  },
  {
    id: 'low-sun',
    name: 'Low Sun',
    line: 'A downhill longboard run, right in the browser.',
    job: 'value',
    clip: 'low-sun',
    shows: 'A longboarder riding down a coast road at golden hour in Low Sun',
    idea: 'A full 3D game with nothing to install. Open the link, lean into the bends and try to beat Nico to the bottom of the road before the sun goes down.',
    does: [
      'Steer, tuck and slide through every bend',
      'Two roads: beat Nico on the coast to open the canyon',
      'Combos, medals and section times to come back for',
      'Plays with a keyboard, or with two thumbs on a phone',
      'Films your ride and saves it as a video',
    ],
    built:
      'Drawn with WebGPU, the browser’s newest way to use the graphics card, in plain JavaScript: no game engine and no libraries. The rider, his shirt, the falls, the sea and the light are all worked out live, picture by picture.',
    tech: ['WebGPU', 'WGSL', 'JavaScript', 'Web Audio', 'WebCodecs'],
    links: [{ label: 'Play Low Sun', href: 'https://low-sun-dun.vercel.app/' }],
    note: 'Needs a recent browser. The first start can take a minute.',
  },
  {
    id: 'people-of-la',
    name: 'People of Los Angeles',
    line: 'A 3D city you walk through to meet people.',
    job: 'point',
    clip: 'people-of-la',
    shows: 'Running through the colorful streets of People of Los Angeles, by day and at night',
    idea: 'What if a directory of people felt like a place? Here you walk through a stylized Los Angeles to find the designers and builders who join. It’s in early access.',
    does: [
      'Walk or run through Hollywood, Venice, Santa Monica and Downtown',
      'Daylight and street lamps that follow the real time in Los Angeles',
      'Look around as an invisible guest, without an account',
      'Apply or use an invite to get a character and a profile',
      'Search for a person and be led to them',
    ],
    builtTitle: 'The tech underneath',
    built:
      'The city is drawn live in the browser with Three.js and React Three Fiber, inside a Next.js app. Streets, buildings and shop signs are put together in code instead of loading as one big model, and Supabase holds the profiles, invites and sign-in.',
    tech: ['Next.js', 'React', 'Three.js', 'React Three Fiber', 'WebGL', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    links: [{ label: 'Walk the City', href: 'https://www.peopleofla.online/' }],
  },
]

/** Work in progress: a recording of each project, what it does and how we are building it */
export default function Projects() {
  return (
    <section id="projects">
      {PROJECTS.map((p) => (
        <article className="project wrap" key={p.id}>
          <div className="project__top">
            <div data-in>
              <h2 className="h3">{p.name}</h2>
              <p className="lead">{p.line}</p>
            </div>
            <BobMark id={p.id} job={p.job} place="project" point={-1} />
          </div>
          {p.clip && (
            <div className="framed" role="img" aria-label={p.shows}>
              <Clip name={p.clip} />
            </div>
          )}
          {p.stills && (
            <ul className="framed stills" tabIndex={0} role="group" aria-label={`Screens from ${p.name}`}>
              {p.stills.map((s) => (
                <li key={s.file}>
                  <picture>
                    <source type="image/avif" srcSet={`/work/${s.file}.avif`} />
                    <img src={`/work/${s.file}.jpg`} alt={s.alt} width={720} height={1280} loading="lazy" decoding="async" />
                  </picture>
                </li>
              ))}
            </ul>
          )}
          <div className="project__more" data-in>
            <div>
              <h3>The idea</h3>
              <p>{p.idea}</p>
            </div>
            <div>
              <h3>What it does</h3>
              <ul>
                {p.does.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>{p.builtTitle ?? 'How it’s built'}</h3>
              <p>{p.built}</p>
            </div>
          </div>
          <div className="project__foot" data-in>
            <div className="project__links">
              {p.links.map((l, i) => (
                <a className={i ? 'link' : 'btn btn--line'} href={l.href} target="_blank" rel="noopener" key={l.href}>
                  {l.label}
                </a>
              ))}
            </div>
            <ul className="tech" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {p.note && <p className="project__note">{p.note}</p>}
          </div>
        </article>
      ))}
    </section>
  )
}
