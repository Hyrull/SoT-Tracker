import Dropdown from '../../../components/Dropdown/Dropdown'
import EmblemCard from '../../../components/EmblemCard/EmblemCard'
import checkmark from '/assets/img/icons/sot_checkmark.svg'
import { FactionDropdownProps, Emblem } from '../../../types/types'
import factionNames from '../Data/FactionNames'
import dropdownArrow from '/assets/img/icons/Unfold.svg'
import { isEmblemPinned } from '../Utils/pinnedUtils'


const FactionDropdown = ({
  factionKey, factionData, hideCompleted, showRewards, searchQuery, pinned, onTogglePin
  }: FactionDropdownProps) => {

  // Function to check search match
  const matchesSearch = (emblem: Emblem) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      emblem.DisplayName?.toLowerCase().includes(searchLower) ||
      emblem.Description?.toLowerCase().includes(searchLower) ||
      // Note that "Description?" implies that it's an optional field - the data merge currently doesn't check if the user's commendation exists in the data. This is a workaround before I fix this!
      emblem.reward?.toLowerCase().includes(searchLower) ||
      emblem.reward_graded?.some(r => r.reward.toLowerCase().includes(searchLower))
    )
  }

  // EmblemCard doesn't render emblems without an image, so don't count them either
  const mainEmblems = (factionData.Emblems?.Emblems || []).filter(emblem => emblem.image) // Access main emblems - sometimes emblems are nested in campaigns
  const filteredMainEmblems = mainEmblems.filter(matchesSearch) // Applying the search filter

  // Campaigns handling
  const campaigns = factionData.Campaigns ? Object.entries(factionData.Campaigns) : []
  const filteredCampaigns = campaigns.map(([campaignKey, campaign]) => ({
    key: campaignKey,
    title: campaign.Title,
    emblems: (campaign.Emblems || []).filter(emblem => emblem.image).filter(matchesSearch),
  }))

  // Calculating total and completed emblems
  const totalEmblems =
    filteredMainEmblems.length +
    filteredCampaigns.reduce((count, campaign) => count + campaign.emblems.length, 0)

  const completedEmblems =
    filteredMainEmblems.filter((emblem) => emblem.Completed).length +
    filteredCampaigns.reduce(
      (count, campaign) =>
        count + campaign.emblems.filter((emblem) => emblem.Completed).length,
      0
    )

  const level = 0 // Placeholder for now - I'll introduce the level display someday (maybe)

  // To avoid the custom progress bar's class to be "Athenas-Fortune" rather than "Athena's.Fortune"
  const sanitizeClass = (name: string) =>
  String(name || '')
    .replace(/['’\u2019]/g, '')        // remove ASCII + common Unicode apostrophes
    .replace(/\./g, '-')               // replace dots with hyphens
    .replace(/[^A-Za-z0-9_-]+/g, '-')  // collapse any other weird chars into '-'
    .replace(/^-+|-+$/g, '');          // trim leading/trailing hyphens


  ////////////////////////////////////
  // Time to actually display stuff
  // Using the Dropdown component, and nesting the EmblemCard component in it. Fun!

  if(totalEmblems == 0) {
    return null
  } else {
      return (
        <Dropdown
        key={factionKey}
        autoOpen={searchQuery.trim() !== ''}

        // FACTION HEADER
        title={({ displayContent }) => (
          <>
          {/* spans only: this ends up inside a <button> (see Dropdown), and the icons are decorative (the name is right next to them) */}
          <span className='faction-header'>
          <span className={`progress-bar ${sanitizeClass(factionNames[factionKey].name)}`}
                style={{
                  width: `${(completedEmblems / totalEmblems) * 100}%`,
                }}
              />
            <img
              className='faction-icon'
              src={factionNames[factionKey].logo}
              alt=''
              />
              <span className='faction-info'>
                <span className='faction-text'>
                  <span className='faction-name'>{`${factionNames[factionKey].name}`}</span>
                  <span className='faction-count'>{`${completedEmblems}/${totalEmblems}${level ? ` (Level: ${level})` : ''}`}</span>
                </span>
              {completedEmblems === totalEmblems && <img src={checkmark} alt='Completion checkmark' className='checkmark'/> }
              </span>
            <span>
              <img
                className='faction-banner'
                src={factionNames[factionKey].banner}
                alt=''
                />
            </span>

            <img
              src={dropdownArrow}
              alt=''
              className={`arrow ${displayContent ? 'rotate' : ''}`}
            />
          </span>
        </>
    )}



      // Actual commendations display
        content={
        <div>
          {/* Main emblems */}
          {filteredMainEmblems.length > 0 && (
            <div className="category">
              <ul>
                {filteredMainEmblems
                  .filter((emblem) => !hideCompleted || !emblem.Completed)
                  .map((emblem, index) => (
                    <EmblemCard 
                      key={`main-${index}`} 
                      emblem={emblem} 
                      showRewards={showRewards}
                      factionKey={factionKey}
                      isPinned={isEmblemPinned(emblem, pinned || [], factionKey)}
                      onTogglePin={onTogglePin}
                    />
                  ))}
              </ul>
            </div>
          )}

          {/* Campaigns */}
          {filteredCampaigns.map((campaign) => {
            if (campaign.emblems.length === 0) return null
            return (
              <div key={campaign.key} className="category">
                <h3>{campaign.title}</h3>
                <ul>
                  {campaign.emblems
                    .filter((emblem: Emblem) => !hideCompleted || !emblem.Completed)
                    .map((emblem: Emblem, index: number) => (
                      <EmblemCard 
                        key={`${campaign.key}-${index}`} 
                        emblem={emblem} 
                        showRewards={showRewards}
                        factionKey={factionKey}
                        campaignKey={campaign.key}
                        isPinned={isEmblemPinned(emblem, pinned || [], factionKey, campaign.key)}
                        onTogglePin={onTogglePin}
                      />
                    ))
                  }
                </ul>
              </div>
            )
          })}
        </div>
      }
    />
    )  
}
}

export default FactionDropdown