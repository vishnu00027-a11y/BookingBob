import { Cta, PageHero } from '../components/Blocks'
import Contact from '../components/Contact'
import Projects from '../components/Projects'
import { anchor } from '../lib/scroll'

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        title="Live projects."
        sub="The interesting things we’re working on right now. See the ideas and how we’re building them, and try them as they grow."
        hello="Work in progress!"
        actions={
          <>
            <Cta>Get Started</Cta>
            <a className="btn btn--line" {...anchor('projects')}>
              See the Projects
            </a>
          </>
        }
      >
        <div className="hero__floor" />
      </PageHero>
      <Projects />
      <Contact title="Yours could be next." lead="Tell us what you have in mind. We’ll show you how it could look." />
    </>
  )
}
