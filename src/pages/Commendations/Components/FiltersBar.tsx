import refreshIcon from '/assets/img/icons/refresh.svg'
import crossIcon from '/assets/img/icons/Cross.svg'
import searchIcon from '/assets/img/icons/search.svg'
import { FiltersBarProps } from '../../../types/types'
import unfold from '/assets/img/icons/Unfold.svg'
import './FiltersBar.scss'
import { useEffect, useState } from 'react'




const FiltersBar = ({
  hideCompleted, toggleHideCompleted, 
  showRewards, toggleShowRewards, 
  searchQuery, setSearchQuery, 
  refreshData, refreshing, refreshCooldownEnd,
  isSticky, isDemo,
  onExpandChange}: FiltersBarProps) => {
    
    const [isExpanded, setIsExpanded] = useState(false)

    // countdown for the refresh cooldown. It ticks here and not in Commendations, so the 1 re-render/s doesn't touch the whole list
    const [now, setNow] = useState(() => Date.now())
    useEffect(() => {
      if (!refreshCooldownEnd) return
      setNow(Date.now())
      const interval = setInterval(() => {
        setNow(Date.now())
        if (Date.now() >= refreshCooldownEnd) clearInterval(interval)
      }, 1000) // 1s
      return () => clearInterval(interval)
    }, [refreshCooldownEnd])
    const cooldownSeconds = Math.max(0, Math.ceil((refreshCooldownEnd - now) / 1000))

    const handleToggleExpand = () => {
    const newExpandedState = !isExpanded
    setIsExpanded(newExpandedState)
    if (onExpandChange) {
      onExpandChange(newExpandedState) // notify commendations.tsx about it
    }
  }

return (
    <div className={`filters ${isSticky ? 'sticky' : ''} ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div className='toggle-and-search'>
        <button className={`toggle-button ${hideCompleted ? 'off' : 'on'}`} onClick={toggleHideCompleted}
          role='switch' aria-checked={!hideCompleted}>
          <span className="toggle-text">Show Completed</span>
          <span className="slider"><span className="slider-handle"></span></span>
        </button>

        <div className='search-bar-container'>
          <input
            type="text"
            className="search-bar"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label='Search commendations'
          />
          <button className='clear-search' 
            onClick={() => setSearchQuery('')} 
            aria-label='Clear search'
            style={{ visibility: searchQuery ? 'visible' : 'hidden' }}>
            <img src={crossIcon} alt="" />
          </button>
          <img src={searchIcon} alt="" style={{ visibility: searchQuery ? 'hidden' : 'visible' }} className='search-icon'/>
        </div>

        <button className={`toggle-button ${showRewards ? 'on' : 'off'}`} onClick={toggleShowRewards}
          role='switch' aria-checked={showRewards}>
            <span className="toggle-text">Show Rewards</span>
            <span className="slider"><span className="slider-handle"></span></span>
        </button>
        
        <button onClick={refreshData} 
          disabled={refreshing || isDemo || cooldownSeconds > 0} 
          className={`refresh-button ${refreshing ? 'refreshing' : ''} ${isDemo ? 'demo-version' : ''} ${cooldownSeconds > 0 ? 'cooldown' : ''}`}
          title={isDemo ? "Can't refresh in demo mode!" : cooldownSeconds > 0 ? `You can refresh again in ${cooldownSeconds}s` : 'Refresh your data'}>
        <p>{cooldownSeconds > 0 ? `Refresh again in ${cooldownSeconds}s` : 'Refresh my data'}</p>
        {cooldownSeconds > 0 && <span className='refresh-countdown' aria-hidden='true'>{cooldownSeconds}s</span>}
        <img src={refreshIcon} alt="" />
        </button>
      </div>

      <button 
        className="mobile-toggle-button" 
        onClick={handleToggleExpand}
        aria-label={isExpanded ? 'Hide filters' : 'Show filters'}
      >
        <p>Filters</p>
        <img src={unfold} alt="" className="unfold-icon" />
      </button>
    </div>
  );
};

export default FiltersBar;