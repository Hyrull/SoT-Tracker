import { Link } from 'react-router'
import './Footer.scss'
import externalLinkIcon from '/assets/img/icons/external_link.svg'

function Footer() {
  return (
    <footer>
      <div className='credits-and-code'>
        <p>Website made by Hyrul & Freya</p>
        <Link to='/privacy' className='privacy-link'>Privacy</Link>
        <div className='code-link'>
          <a href='https://github.com/Hyrull/SoT-Tracker' target="_blank" rel="noopener noreferrer">Source code</a>
          <img src={externalLinkIcon} alt="External link" className="external-link-icon" />
        </div>
      </div>
      <div className='disclaimer'>
        <p>Not affiliated with Rare or Xbox Game Studios. Sea of Thieves is a Microsoft trademark.</p>
      </div>
    </footer>
  )
}

export default Footer