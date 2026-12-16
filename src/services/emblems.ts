import { AllCommsData } from '../types/types'

// quick toggle for me when working the backend
// const apiUrl = 'http://localhost:10000/api'
const apiUrl = 'https://backend.sot-tracker.com/api'

export const fetchEmblems = async (token: string | null, isDemo: boolean): Promise<{ data: AllCommsData; error?: string }> => {
  try {
    if (isDemo) {
      const res = await fetch('/data/exampleData.json')
      if (!res.ok) return { data: {}, error: 'Could not load the demo data. Please try again later.' }
      const demoData: AllCommsData | null = await res.json().catch(() => null) // not JSON = probably an HTML fallback page
      if (!demoData) return { data: {}, error: 'Could not load the demo data. Please try again later.' }
      return { data: demoData }
    }

    const response = await fetch(`${apiUrl}/data/emblems`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })

  if (response.status === 204) {
    // No data - fresh account, probably
  return { data: {} }
  }

  if (response.status === 401) {
    // Token invalid / expired
  return { data: {}, error: 'Your session has expired. Please log in again.' }
  }

    if (!response.ok) {
      // 404 / 500 etc. come with a { message } or { error } body - don't mistake it for commendation data
      let serverMessage = 'Failed to load your commendations. Please try again later.'
      try {
        const errorData = await response.json()
        if (errorData.error) serverMessage = errorData.error
        if (errorData.message) serverMessage = errorData.message
      } catch {
        // response wasn't JSON, keep the generic message
      }
      return { data: {}, error: serverMessage }
    }

    const data: AllCommsData = await response.json()
    return { data }
  } catch (err: any) {
    return { data: {}, error: err?.message || 'Unknown error fetching emblems' }
  }
}


// ratExpired: the update failed because the user's RAT is dead (not their login session). retryAfter: seconds left on the backend's refresh cooldown (429)
export const refreshEmblems = async (token: string | null, isDemo: boolean): Promise<{ data?: AllCommsData; error?: string; ratExpired?: boolean; retryAfter?: number }> => {
  if (isDemo) return { error: 'Cannot refresh in demo mode.' }
  // Surely some smart ones will enable the sync button in the demo page to see what it'd do

  try {
    // Step 1: trigger backend update
    const updateRes = await fetch(`${apiUrl}/data/update`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
    if (!updateRes.ok) {
      if (updateRes.status === 503) {
        throw new Error('The Sea of Thieves API is currently down. Try again later.')
      }
      let serverMessage = 'Failed to refresh data' // just a generic one, but supposedly will never be shown
      let hasErrorKey = false
      let hasMessageKey = false
      try {
        const errorData = await updateRes.json()
        if (errorData.error) {
          serverMessage = errorData.error
          hasErrorKey = true
        }
        if (errorData.message) {
          serverMessage = errorData.message
          hasMessageKey = true
        }
      } catch (e) {
        // response wasn't JSON, ignore
      }

      // Both a dead RAT and a dead login session are a 401 here. The RAT one answers { error }, the auth middleware's answers { message } - that's the only difference for now
      if (updateRes.status === 401 && hasErrorKey && !hasMessageKey) {
        return { error: serverMessage, ratExpired: true }
      }

      // 429: "Please wait 37s before refreshing again." (the Retry-After header isn't readable from the browser through CORS)
      if (updateRes.status === 429) {
        const seconds = parseInt(serverMessage.match(/(\d+)\s*s/)?.[1] ?? '', 10)
        return { error: serverMessage, retryAfter: seconds || 60 }
      }

      throw new Error(serverMessage)
    }

    // Fetch the updated data
    const { data, error } = await fetchEmblems(token, isDemo)
    if (error) throw new Error(error)

    return { data }
  } catch (err: any) {
    return { error: err?.message || 'Unknown error refreshing data' }
  }
}