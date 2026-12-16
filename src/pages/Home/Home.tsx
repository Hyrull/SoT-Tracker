import './Home.scss'
import HomeQuestion from "./Components/HomeQuestion"
import CarouselBanner from './Components/CarouselBanner'
import { Link } from 'react-router'

function Home() {
  return (
    <div className='main'>
      <div className='homepage-carousel'>
        <h1>SoT Tracker - A commendations companion app, because the in-game menus are a mess</h1>
        <CarouselBanner/>
      </div>
      <div className="homepage">
        
        <HomeQuestion 
        title="What is this website?" 
        content="SoT Tracker is a custom way to browse your Sea of Thieves commendations. 
        I originally built it for myself as a way to have all my commendations be displayed on a single page, ordered, organized, with filter and search options, 
        and displaying what each of them unlocks. Since the game couldn't provide half these features, I made them myself."
        />  

        <HomeQuestion
        title="Why bother, when in-game menus exists?"
        content="Again, the in-game menus doesn't have filtering, search bars, and doesn't say what they unlock. And I wanted a tool that's quick, responsive and easy to use while you're in-game."
        />

        <HomeQuestion
        title="How does it even work?"
        content="You create an account on this website, and then import your Rare Authentification Token (RAT) from the Sea of Thieves website - gives our website a temporary
        read-only access to your game progress (levels, commendations, monthly ledger unlocks). No data of yours is kept in the databases, would you delete your SoT Tracker account.
        Your RAT is stored crypted in the database. Everything is open-source, so if you can read code, you'll find the GitHub repos below."
        />

        <HomeQuestion
        title="What's this score/number I can see when I'm logged in?"
        content="Your account score. Each grade of each commendation awards a number of points, all of which adds up to form your total score. The higher the better! You can hover any commendation (or tap, on mobile) to see how many points it gives, in the top-left corner."
        />

        <HomeQuestion
        title="Does this website work on mobile? / Is an app planned?"
        content="The website does work on mobile. You can get the website as an 'app' by opening it via Google Chrome, pressing the three dots in the top-right corner and selecting 'Add to Home Screen'."
        />

        <HomeQuestion
        title="What does it look like?"
        content={
          <>
          See a couple screenshots on the carousel above or try browsing the <Link data-itemprop='url' to='/commendations'>Commendations</Link> page - 
          even without making an account, you can browse a demo page with my own commendations from December 2026.
          </>
        }
        />
        <HomeQuestion
        title='Why use the "rat" token and not an importer like other fan websites?'
        content='This website was originally built to meet my own needs - as a companion app while playing. While an importer would work just as well, it requires more steps: open the SoT website profile page, run the script, 
        go back to the tracker and refresh. By using the "rat" token instead, a single click on the "refresh" button here is enough to refresh everything, which is far more convenient - even though it must be updated every week or so.'
        />
        
        <HomeQuestion
          title="Let me see the code!"
          content={
            <p>
              Sure. You can find it on the website's footer at any time, or here:{' '}
              <a href="https://github.com/Hyrull/SoT-Tracker"
                target="_blank" rel="noopener noreferrer">
                frontend code</a>
              ,{' '}
              <a href="https://github.com/Hyrull/SoT-Tracker-backend"
                target="_blank" rel="noopener noreferrer">
                backend code</a>.
            </p>
          }
        />
        <HomeQuestion
          title="I have feedback / more questions."
          content={
            <>
              For bug reports, either send an issue on the repos above, or email{" "}
              <a href="mailto:contact@sot-tracker.com">contact@sot-tracker.com</a>. Feel
              free to DM me any question or suggestion too.
            </>
          }
        />
      </div>
    </div>

  )
}

export default Home