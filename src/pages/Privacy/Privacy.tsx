import { useEffect } from 'react'
import './Privacy.scss'
import HomeQuestion from '../Home/Components/HomeQuestion'

const CONTACT_EMAIL = 'contact@sot-tracker.com'
const LAST_UPDATED = 'December 16th, 2026'

// Hey, future me: this page describes what the backend REALLY does (models, logger, rateLimit, deleteUser).
// If you add a mailer, analytics, an export endpoint, password change, log rotation or an inactive-account purge, update it BEFORE shipping.
function Privacy() {
  // no per-page titles in the app yet, so this one sets its own and puts the old one back on leave
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Privacy - SoT Tracker'
    return () => { document.title = previousTitle }
  }, [])

  return (
    <div className='privacy-page'>
      <div className='privacy-intro'>
        <h1>Privacy - what I store & why</h1>
        <p>
          GDPR is real and I love it and I respect it.
        </p>
        <p className='privacy-updated'>Last updated: {LAST_UPDATED}</p>
      </div>

      <div className='privacy-content'>

        <HomeQuestion
          title='The short version (TL;DR)'
          content={
            <>
              <p>
                 I initially made the website for myself. <strong>I only store what I need for you to be able to use it too</strong>. The rest I don't care about.
              </p>
              <p>
              I store your email, nickname, a hashed password, your encrypted RAT token and your Sea of Thieves progress. Nothing else. No cookies, no analytics, no ads, no trackers
              </p>
              <p>
              I don't sell anything and I don't share anything, except with the services that are needed to run the website (database etc, listed below).</p>
              <p>
              It stays until you delete your account. The delete button is in your Settings and it wipes everything instantly.
              Need a copy of your data, locked out, or any question: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            </>
          }
        />

        <HomeQuestion
          title="Who's behind this?"
          content={
            <>
              <p>
                Hyrul. SoT Tracker is a hobby project, no one requires anything of me. I only work with Freya, who handles the design aspects.
                In GDPR terms I'm the one responsible for your data (the "controller"), so I'm also the one you talk to about it.
              </p>
              <p>Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
            </>
          }
        />

        <HomeQuestion
          title='What exactly do you store?'
          content={
            <>
              <p>When you make an account and use it, this is what ends up in my database:</p>

              <p><strong>Your email address</strong>. To tell accounts apart and to log you in. It's stored in lowercase.
              I don't send emails at all (no newslette etc), so for now it's only a login ID.</p>

              <p><strong>Your nickname.</strong> Shown in the header when you're logged in, 32 characters max. It doesn't have to be your pirate name,
                or any real name. It's also part of your login session token. You're the only one who sees it.</p>

              <p><strong>Your password, as a hash.</strong> Only a bcrypt hash is stored. Nobody can read your password back from it, me included.
                The flip side is that I can't recover it for you either (see further below).</p>

              <p><strong>Your RAT token, encrypted.</strong> It's encrypted with AES-256-GCM before it hits the database, and the key lives on my server,
                not in the database. It's only decrypted in memory when you press refresh, to ask seaofthieves.com for your progress.
                It is never sent back to your browser.</p>

              <p><strong>Your Sea of Thieves progress.</strong> Your commendations (grades, completion, progress values), your faction levels, guilds you're in,
                and your profile overview exactly as seaofthieves.com returns it - I store it as received, I don't filter it.
                Older accounts may also still have some monthly ledger data, which isn't refreshed anymore.</p>

              <p><strong>Your favourites</strong> (commendations you pinned) and <strong>your score</strong>. These are SoT Tracker specific things, not from Rare.</p>
                
              <p><strong>A few technical bits.</strong> The date you signed up, the date of your last refresh, and an internal counter that
                lets me log out every session of an account at once. None of those mean anything on their own.
              </p>
            </>
          }
        />

        <HomeQuestion
          title="What DON'T you store?"
          content={
            <>
              <p><strong>No IP addresses</strong> in the database. No browsing history, no device info, no location.</p>
              <p>
                <strong>No Xbox, Microsoft or Steam login.</strong> The RAT is the only thing I get from the game side.
              </p>
              <p><strong>No payment info</strong> (obviously, how could I even have that anyway).</p>
              <p><strong>No real name</strong>, unless you used it as your nickname or in your email.</p>
            </>
          }
        />

        <HomeQuestion
          title='Why do you need all this?'
          content={
            <>
              <p>
                To run the account you asked for: log you in, fetch your progress, keep it, show it to you. That's the legal basis for almost
                everything above (GDPR art. 6-1b, "performing the service you signed up for").
              </p>
              <p>
                The basic server logs and the rate limiting (see below) are there to keep the website secure and working. That's a legitimate
                interest (art. 6-1f), and I keep it to the strict minimum.
              </p>
              <p>
                No marketing, no profiling, no automated decisions about you, nothing to build a yearly rewind from. I don't care about all these.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='Cookies, analytics, tracking?'
          content={
            <>
              <p>
                None. The website sets no cookies, runs no analytics, loads no ad network and no social widgets. Even the font is hosted on my
                website itself rather than on Google Fonts. That's why there is no annoying cookie banner.
              </p>
              <p>What your browser does keep on your device (<code>localStorage</code>), strictly to make the website work:</p>
              <p><code>token</code> - your login session. Valid for up to 28 days, removed when you log out.</p>
              <p><code>commendationFilters</code> - your two toggles ("hide completed" and "show rewards"), so they're remembered next visit.</p>
              <p>
                Both stay on your device and never go anywhere on their own. You can wipe them from your browser settings at any time, you'll just be logged out.
                Without an account, the demo page only stores the toggles.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='Who else handles my data?'
          content={
            <>
              <p>Here's the services everything goes through:</p>
                <p>
                  <strong>My own server</strong> runs the API. I host it at home, so that's where your requests end up and where the logs below live. Only I see them.
                </p>
                <p>
                  <strong>MongoDB (Atlas)</strong> hosts the database. This is where your email, hashed password, encrypted RAT and progress are stored. Accessible from my IP only.
                </p>
                <p>
                  <strong>Cloudflare</strong> runs the DNS of the domain and carries the traffic between your browser and my API (Cloudflare Tunnel).
                  So it sees your IP address and your requests to the API. It also passes your IP to my server, so I can rate limit you if you're naughty.
                </p>
                <p>
                  <strong>GitHub (GitHub Pages)</strong> hosts the website files. Like any host, it only sees your IP address and the pages you click on.
                </p>
                <p>
                  <strong>Rare / Microsoft</strong> in two ways. First, when you hit refresh, my server sends a request with your RAT to seaofthieves.com to fetch your progress. 
                  Second, the commendation icons are loaded straight from Microsoft's own image servers
                  by your browser, so those servers see your IP address too. Their privacy policy applies to that part, not mine. 
                  Basically just like when you browse your Pirate Profile section of the official Sea of Thieves website.
                </p>
              <p>
                Some of these are US companies, and they handle data transfers outside the EU
                under their own safeguards, so check their policies if that matters to you.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='What about logs?'
          content={
            <>
              <p>
                My server keeps basic technical logs - mostly errors and "a refresh happened" lines so I can troubleshoot issues. They contain timestamps,
                error messages and sometimes the internal ID of an account (a random database ID, not your email, nickname, password or RAT).
                I specifically keep your RAT out of them.
              </p>
              <p>
                IP addresses aren't written to them. The rate limiter, which blocks password guessing and mass account creation, keeps your IP in the server's
                memory for 15 minutes to an hour at most, and loses it whenever the server restarts. It's not logged.
              </p>
              <p>
                I don't archive the logs. They sit on the server until they get cleared or the server gets restarted. GitHub and Cloudflare have their own logs, though, see above.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='How long do you keep it?'
          content={
            <>
              <p>
                Until you delete your account. There's no expiry date, and no cleanup of inactive accounts (not yet - if I add one, remind me to update this).
                If you update your RAT, the old one is overwritten. When you delete your account, it deletes everything I know about you (your email, nickname, password, rat, SoT data, pinned comms)
              </p>
            </>
          }
        />

        <HomeQuestion
          title='How do I delete my data?'
          content={
            <>
              <p>
                Go to <strong>Settings</strong>, press <strong>"Delete my account and data"</strong> and confirm with your password. Your account and all your data
                (everything in the "what exactly do you store" list) are deleted from the live database on the spot. No grace period and it can't be undone.
                Every login session of that account obviously dies with it.
              </p>
              <p>
                <strong>Locked out?</strong> There's no password recovery and no password change right now (it would need me to send emails, and I didn't set that up).
                If you forgot your password, email me from the address you signed up with, with your nickname, and I'll delete the account manually so you can start over.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='Can I get a copy of my data, or fix it?'
          content={
            <>
              <p>
                There's no export button yet. Email me from the address of your account and I'll send you everything linked to it as a JSON file. It's free,
                and I'll answer within a month at the very most. Pinging me on Discord works too.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='What are my rights?'
          content={
            <>
              <p>Under the GDPR (EU/EEA/UK), you can ask me to:</p>
                <p><strong>Give you access</strong> to the data I have on you, and a copy of it.</p>
                <p><strong>Correct</strong> anything that's wrong.</p>
                <p><strong>Delete</strong> it (the button above, or by email).</p>
                <p><strong>Pause</strong> the use of your data while a dispute is being sorted out.</p>
                <p><strong>Hand it over</strong> in a common format so you can take it elsewhere.</p>
                <p><strong>Stop</strong> the processing that's based on my legitimate interest (the logs and rate limiting).</p>
              <p>
                To use any of them, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. It's free, and I answer within one month. Write from the
                email of the account, just to make sure it's really you.
              </p>
              <p>
                If you think I handled your data badly, you can complain to your national data protection authority.
                I'd rather you told me first so I can fix it though, but it's your call.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='Is my data safe?'
          content={
            <>
              <p>
                As safe as I can: passwords are hashed with bcrypt, the RAT is encrypted with a key that isn't in the database, everything goes over HTTPS,
                login and signup attempts are rate limited, and I can revoke sessions server-side. The code is open source (links on the homepage),
                so you can check by yourself.
              </p>
              <p>
                If MongoDB ever had a security breach and a hacker looked into the SoT Tracker database (...why?),
                emails, nicknames and game progress would be exposed, while passwords and RAT tokens wouldn't be readable. In that case I'd tell the affected users by email,
                and the authorities where required. The RAT also expires on its own annoyingly fast, which limits the damage even further.
              </p>
            </>
          }
        />

        <HomeQuestion
          title='Will this page change?'
          content={
            <p>
              Probably, over time. The date at the top tells you when it was last updated, and since this page lives in the open-source repo,
              every version of it is in the GitHub history. If I change what I do with your data, I'll update this page too.
            </p>
          }
        />

        <HomeQuestion
          title='Still have a question?'
          content={
            <p>
              Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You can also ping me (@hyrul) on Discord for general questions, I'm on most SoT servers.
            </p>
          }
        />

      </div>
    </div>
  )
}

export default Privacy
