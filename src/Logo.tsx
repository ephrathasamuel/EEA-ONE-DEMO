import logoDark from './assets/eea-logo-dark.png'
import logoLight from './assets/eea-logo-light.png'

// The full EEA logo in a solid colour picked for each theme, so its thin lines stay readable.
export function Logo({ alt = '' }: { alt?: string }) {
  return <><img className="tlogo d" src={logoDark} alt={alt} /><img className="tlogo l" src={logoLight} alt="" aria-hidden="true" /></>
}
