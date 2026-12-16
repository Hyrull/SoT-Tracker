import { useEffect, useState, useCallback, useMemo, useDeferredValue } from 'react'
import { Link } from 'react-router'
import { AllCommsData, Emblem, PinnedItem } from '../../types/types'
import './Commendations.scss'
import FiltersBar from './Components/FiltersBar'
import FactionDropdown from './Components/FactionDropdown'
import factionNames from './Data/FactionNames'
import DemoBanner from './Components/DemoBanner'
import NoCommendations from './Components/NoCommendations'
import Dropdown from '../../components/Dropdown/Dropdown'
import EmblemCard from '../../components/EmblemCard/EmblemCard'
import { useToast } from '../../contexts/ToastContext'
import { fetchEmblems, refreshEmblems } from '../../services/emblems'
import { fetchPinned, addPinned, removePinned } from '../../services/pinned'
import { useUser } from '../../contexts/UserContext'
import { resolvePinnedEmblems, isEmblemPinned, createPinnedItem } from './Utils/pinnedUtils'
import dropdownArrow from '/assets/img/icons/Unfold.svg'
import pinnedLogo from '/assets/img/faction logos/Pinned_logo.webp'
import pinnedBanner from '/assets/img/faction banners/Favorites_banner.webp'



const Commendations = () => {
  const [emblems, setEmblems] = useState<AllCommsData>({})
  const [hideCompleted, setHideCompleted] = useState(true)
  const [showRewards, setShowRewards] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearchQuery = useDeferredValue(searchQuery) // the input stays snappy, the card list catches up
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSticky, setIsSticky] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const { token, refreshScore, logout } = useUser()
  const [pinned, setPinned] = useState<PinnedItem[]>([])

  const isDemo = !token
  const { showToast } = useToast()

  // Resolve pinned items to full emblem objects
  const pinnedEmblems = useMemo(
    () => resolvePinnedEmblems(pinned, emblems).filter(emblem => emblem.image), // imageless ones aren't rendered, so don't count them
    [pinned, emblems]
  )
  
  // Fetch emblems and pinned items on mount
  useEffect(() => {
    // if the token changes mid-request (logout while loading...), the old response must not land on the new state
    let cancelled = false

    const getEmblems = async () => {
      setLoading(true)
      const { data, error } = await fetchEmblems(token, isDemo)
      if (cancelled) return
      setEmblems(data)
      if (error) setError(error)
      else setError(null)
      setLoading(false)
    }

    const getPinned = async () => {
      const { data, error } = await fetchPinned(token)
      if (cancelled) return
      setPinned(data)
      if (error) console.error('Error fetching pinned:', error)
    }

    getEmblems()
    if (!isDemo) {
      getPinned()
    } else {
      setPinned([]) // logged out, don't keep the previous user's favorites around
    }

    return () => {
      cancelled = true
    }
  }, [token, isDemo])

  const handleRefreshClick = async () => {
    if (!token) return

    setRefreshing(true)
    const { data, error } = await refreshEmblems(token, isDemo)
    if (data) {
      setEmblems(data)
      showToast('Data successfully refreshed!', 'success')
    } else if (error) {
      showToast(error, 'error')
    }
    setRefreshing(false)
    await refreshScore()
  }

const handleTogglePin = useCallback(async (emblem: Emblem, factionKey?: string, campaignKey?: string) => {
  // Demo mode - local state only
  if (isDemo) {
    const isPinned = factionKey 
      ? isEmblemPinned(emblem, pinned, factionKey, campaignKey)
      : pinned.some(p => p.emblem === emblem.DisplayName)
    
    if (isPinned) {
      // Remove from local state
      setPinned(pinned.filter(p => 
        factionKey
          ? !(p.faction === factionKey && 
              p.emblem === emblem.DisplayName && 
              p.campaign === campaignKey)
          : p.emblem !== emblem.DisplayName
      ))
      showToast('Removed from favorites (demo mode - not saved)', 'info')
    } else {
      // Can't add without faction context
      if (!factionKey) return
      
      const newPin = createPinnedItem(emblem, factionKey, campaignKey)
      setPinned([...pinned, newPin])
      showToast('Added to favorites (demo mode - not saved)', 'info')
    }
    return
  }

  // Authenticated mode - API calls
  if (!token) return

  const isPinned = factionKey 
    ? isEmblemPinned(emblem, pinned, factionKey, campaignKey)
    : pinned.some(p => p.emblem === emblem.DisplayName)

  if (isPinned) {
    // Unpinning - emblem name is enough, unlike when we pin
    const { data, error } = await removePinned(
      token,
      emblem.DisplayName,
      factionKey,
      campaignKey
    )
    if (data) {
      setPinned(data)
      showToast('Removed from favorites', 'success')
    } else if (error) {
      showToast(error, 'error')
    }
  } else {
    // Pinning - needs faction context!!
    if (!factionKey) return
    
    const { data, error } = await addPinned(
      token,
      factionKey,
      emblem.DisplayName,
      campaignKey
    )
    if (data) {
      setPinned(data)
      showToast('Added to favorites', 'success')
    } else if (error) {
      if (!error.includes('already pinned')) {
        showToast(error, 'error')
      }
    }
  }
}, [isDemo, pinned, token, showToast])

  // Scroll handling for sticky header
  const handleScroll = useCallback(() => {
    const header = document.querySelector('header')
    const headerHeight = header ? header.offsetHeight : 0
    setIsSticky(window.scrollY > headerHeight)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, {passive: true})
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  const toggleHideCompleted = () => {
    setHideCompleted(!hideCompleted)
  }

  const toggleShowRewards = () => {
    setShowRewards(!showRewards)
  }

  // Loading state
  if (loading) {
    return <div className="loading-container"><p>Loading commendations...</p></div>
  }

  // Error state
  if (error) {
    return (
      <div className="error-container">
        <h2>{error}</h2>
        {!token && <Link to="/login">Log in here</Link>}
        {token && (
          <span
            className='relog-button'
            onClick={() => {
              logout()
            }}
          >
            Log in again
          </span>
        )}
      </div>
    )
  }

  // No data state
  if (Object.keys(emblems).length === 0) {
    return <NoCommendations />
  }

  return (
    <section id="all-commendations">
      <div className={`offset ${isSticky ? 'active' : ''}`} />
      <FiltersBar
        hideCompleted={hideCompleted}
        toggleHideCompleted={toggleHideCompleted}
        showRewards={showRewards}
        toggleShowRewards={toggleShowRewards}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        refreshData={handleRefreshClick}
        refreshing={refreshing}
        isSticky={isSticky}
        isDemo={isDemo}      />

      <ul>
        {/* FAVORITES SECTION */}
        {pinnedEmblems.length > 0 && (
          <Dropdown
            key="favorites"
            title={({ displayContent }) => (
              <div className='faction-header favorites'>
                <div className={`progress-bar favorites`}
                  style={{
                    width: `100%`,
                  }}
                />
                <img
                  className='faction-icon'
                  src={pinnedLogo}
                  alt={'pinned section icon'}
                />
                <div className='faction-info'>
                  <div className='faction-text'>
                    <h2>Favorites</h2>
                    <h3>
                      {pinnedEmblems.length}{' '}
                      {pinnedEmblems.length === 1 ? 'commendation' : 'commendations'}
                    </h3>
                  </div>
                </div>
              <div>
                <img
                  className='faction-banner'
                  src={pinnedBanner}
                  alt={'favorites section banner'}
                  />
              </div>
                <img
                  src={dropdownArrow}
                  alt="Dropdown arrow"
                  className={`arrow ${displayContent ? 'rotate' : ''}`}
                />
              </div>
            )}
            content={
              <div className="category">
                <ul>
                  {pinnedEmblems
                    .filter((emblem) => !hideCompleted || !emblem.Completed)
                    .map((emblem) => (
                      <EmblemCard
                        key={`fav-${emblem.DisplayName}`}
                        emblem={emblem}
                        showRewards={showRewards}
                        isPinned={true}
                        onTogglePin={handleTogglePin}
                      />
                    ))}
                </ul>
              </div>
            }
          />
        )}


      {/* NORMAL FACTION RENDERING */}
        {Object.entries(emblems)
          .filter(([factionKey]) => factionNames[factionKey])
          .map(([factionKey, factionData]) => (
            <FactionDropdown
              key={factionKey}
              factionKey={factionKey}
              factionData={factionData}
              hideCompleted={hideCompleted}
              showRewards={showRewards}
              searchQuery={deferredSearchQuery}
              pinned={pinned}
              onTogglePin={handleTogglePin}
            />
          ))}
      </ul>

      <DemoBanner isDemo={isDemo} />
    </section>
  )
}

export default Commendations