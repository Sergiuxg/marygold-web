
import { Link, useLocation } from 'react-router-dom'
import LotusIcon from '../components/LotusIcon'

function Header() {
  const location = useLocation()
  const isHome = location.pathname === '/'

  function sectionLink(section: string) {
    return isHome ? `#${section}` : `/#${section}`
  }

  return (
    <header className="navbar">
      <Link
        to="/"
        className="logo"
        style={{
          textDecoration: 'none',
          color: 'inherit',
        }}
      >
        <div className="logoIcon">
          <LotusIcon size={38} />
        </div>

        <div>
          <h1>MaryGold</h1>
          <p>BY ANA MASSAGE</p>
        </div>
      </Link>

      <nav>
        <a href={sectionLink('services')}>
          Servicii
        </a>

        <a href={sectionLink('prices')}>
          Prețuri
        </a>

        <Link
          to="/recenzii"
          className={
            location.pathname === '/recenzii'
              ? 'navActive'
              : ''
          }
          aria-current={
            location.pathname === '/recenzii'
              ? 'page'
              : undefined
          }
        >
          Recenzii
        </Link>

        <a href={sectionLink('booking')}>
          Programare
        </a>

        <a href={sectionLink('contact')}>
          Contact
        </a>
      </nav>

      <a
        className="navBtn"
        href={sectionLink('booking')}
      >
        Programează-te
      </a>
    </header>
  )
}

export default Header
