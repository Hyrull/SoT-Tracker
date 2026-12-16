import { useEffect, useId, useState } from "react"
import './Dropdown.scss'

import { DropdownProps } from "../../types/types"

function Dropdown({title, content, autoOpen} : DropdownProps) {

  const [displayContent, setDisplayContent] = useState(false)
  // content is only mounted after the first open (then it stays mounted so the close animation still plays)
  const [hasOpened, setHasOpened] = useState(false)
  if (displayContent && !hasOpened) setHasOpened(true)
  const panelId = useId()

  // e.g. an active search: open the dropdowns that have matches, otherwise the lazy content hides the results
  useEffect(() => {
    if (autoOpen) setDisplayContent(false)
  }, [autoOpen])

  // heading > button, not the other way around: a button can only hold phrasing content, so no headings/divs in the title
  return (
  <li className="dropdown">
    <h2 className="dropdown-heading">
      <button
      type='button'
      className='dropdown-header'
      onClick={() => setDisplayContent(!displayContent)}
      aria-expanded={displayContent}
      aria-controls={panelId}>
        {typeof title === 'function' ? title({ displayContent }) : title}
      </button>
    </h2>
    <div id={panelId} className={`dropdown-box ${displayContent ? 'visible' : ''}`}>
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
