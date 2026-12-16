import { useEffect, useState } from "react"
import './Dropdown.scss'

import { DropdownProps } from "../../types/types"

function Dropdown({title, content, autoOpen} : DropdownProps) {

  const [displayContent, setDisplayContent] = useState(false)
  // content is only mounted after the first open (then it stays mounted so the close animation still plays)
  const [hasOpened, setHasOpened] = useState(false)
  if (displayContent && !hasOpened) setHasOpened(true)

  // e.g. an active search: open the dropdowns that have matches, otherwise the lazy content hides the results
  useEffect(() => {
    if (autoOpen) setDisplayContent(false)
  }, [autoOpen])

  return (
  <li className="dropdown">
    <button 
    className='dropdown-header'
    onClick={() => setDisplayContent(!displayContent)}
    aria-expanded={displayContent}>
      {typeof title === 'function' ? title({ displayContent }) : title}
    </button>
    <div className={`dropdown-box ${displayContent ? 'visible' : ''}`}>
      <div className={`dropdown-content ${displayContent ? 'visible' : ''}`}>
        {hasOpened && (typeof content === 'string' ? (
            <p>{content}</p>
          ) : (
            <>{content}</>
          ))}</div>
    </div>
  </li>
  )
}

export default Dropdown