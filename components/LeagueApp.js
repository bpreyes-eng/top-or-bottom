'use client';

import { useEffect, useMemo, useState } from 'react';

import Image from 'next/image';

const tabs = [

  ['home', '⌂', 'Home'],

  ['standings', '▤', 'Standings'],

  ['schedule', '▦', 'Schedule'],

  ['team', '★', 'My Team'],

  ['moves', '⇄', 'Transactions'],

  ['rules', '☷', 'Rules'],

  ['commish', '⚙', 'Commish'],

];

const fullNames = {

  ARI: 'Arizona Cardinals',

  ATL: 'Atlanta Falcons',

  BAL: 'Baltimore Ravens',

  BUF: 'Buffalo Bills',

  CAR: 'Carolina Panthers',

  CHI: 'Chicago Bears',

  CIN: 'Cincinnati Bengals',

  CLE: 'Cleveland Browns',

  DAL: 'Dallas Cowboys',

  DEN: 'Denver Broncos',

  DET: 'Detroit Lions',

  GB: 'Green Bay Packers',

  HOU: 'Houston Texans',

  IND: 'Indianapolis Colts',

  JAX: 'Jacksonville Jaguars',

  KC: 'Kansas City Chiefs',

  LAC: 'Los Angeles Chargers',

  LAR: 'Los Angeles Rams',

  LV: 'Las Vegas Raiders',

  MIA: 'Miami Dolphins',

  MIN: 'Minnesota Vikings',

  NE: 'New England Patriots',

  NO: 'New Orleans Saints',

  NYG: 'New York Giants',

  NYJ: 'New York Jets',

  PHI: 'Philadelphia Eagles',

  PIT: 'Pittsburgh Steelers',

  SEA: 'Seattle Seahawks',

  SF: 'San Francisco 49ers',

  TB: 'Tampa Bay Buccaneers',

  TEN: 'Tennessee Titans',

  WAS: 'Washington Commanders',

};

const logoCode = team =>

  ({ WAS: 'wsh' }[team] || String(team || '').toLowerCase());

const logoUrl = team =>

  `https://a.espncdn.com/i/teamlogos/nfl/500/scoreboard/${logoCode(team)}.png`;

const normalizeTeam = value =>

  ({ JAC: 'JAX', WSH: 'WAS', LA: 'LAR' }[value] || value);

const fmtDate = value =>

  value

    ? new Date(value).toLocaleString([], {

        month: 'short',

        day: 'numeric',

        hour: 'numeric',

        minute: '2-digit',

      })

    : '';

const statusClass = value =>

  String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

const sortOwners = owners =>

  [...owners].sort(

    (a, b) =>

      (b.points || 0) - (a.points || 0) ||

      (b.pointDifferential || 0) - (a.pointDifferential || 0) ||

      a.draftSlot - b.draftSlot

  );

export default function LeagueApp({ league }) {

  const [tab, setTab] = useState('home');

  const [selectedOwner, setSelectedOwner] = useState(3);

  const owner = useMemo(

    () =>

      league.owners.find(o => o.id === selectedOwner) ||

      league.owners[0],

    [league.owners, selectedOwner]

  );

  return (

    <main className="appShell">

      <div className="content">

        <header className="hero artworkHero">

          <div className="stadiumLights leftLights" />

          <div className="stadiumLights rightLights" />

          <div className="brandArtwork">
            <Image src="/top-or-bottom-logo.png" alt="Top or Bottom — Pick Your Position"
              width={1536} height={864} priority className="officialLogo" />
          </div>

          <div className="season">2026 NFL REGULAR SEASON</div>
          <div className="leagueMotto">10 OWNERS <span>•</span> 30 NFL TEAMS <span>•</span> TOP OR BOTTOM WINS</div>

        </header>

        {tab === 'home' && <Home league={league} setTab={setTab} />}

        {tab === 'standings' && <Standings league={league} />}

        {tab === 'schedule' && <Schedule league={league} />}

        {tab === 'rules' && <LeagueRules />}

        {tab === 'team' && (

          <MyTeam

            league={league}

            owner={owner}

            selectedOwner={selectedOwner}

            setSelectedOwner={setSelectedOwner}

          />

        )}

        {tab === 'moves' && <Moves league={league} owner={owner} />}

        {tab === 'commish' && <Commish league={league} />}

      </div>

      <nav className="bottomNav" aria-label="League navigation">

        {tabs.map(([key, icon, label]) => (

          <button

            key={key}

            className={tab === key ? 'active' : ''}

            onClick={() => {

              setTab(key);

              window.scrollTo({ top: 0, behavior: 'smooth' });

            }}

          >

            <span className="navIcon">{icon}</span>

            <span>{label}</span>

          </button>

        ))}

      </nav>

    </main>

  );

}

function Home({ league, setTab }) {

  const pending =

    league.addDropRequests.filter(x => x.status === 'pending').length +

    league.trades.filter(x => x.status === 'pending').length;

  const sorted = sortOwners(league.owners);

  return (

    <div className="homeDashboard">

      <section className="card leagueSummary">

        <SummaryStat

          icon="🏆"

          label="CURRENT POT"

          value={`$${league.pot.toFixed(0)}`}

          detail="ENTRY + MOVE FEES"

        />

        <SummaryStat icon="●●●" label="LEAGUE SIZE" value="10" detail="OWNERS" />

        <SummaryStat icon="▦" label="SCORING" value="1 PT" detail="WIN • 0.5 TIE" />

      </section>

      <section className="card announcement">

        <div className="sectionTitle">LEAGUE ANNOUNCEMENT</div>

        <p>{league.announcement}</p>


      </section>

      <TransactionLedger league={league} limit={4} onViewAll={() => setTab('moves')} />
      <AvailableTeams league={league} />
      <WeekThirteenNewsletter />

      {pending > 0 && (

        <section className="card alertCard">

          <strong>{pending} pending league move{pending === 1 ? '' : 's'}</strong>

          <button className="textButton" onClick={() => setTab('commish')}>

            Review ›

          </button>

        </section>

      )}

      <section className="card standingsCard">

        <div className="cardHeader">

          <div className="sectionTitle">LEAGUE STANDINGS</div>

          <button className="textButton" onClick={() => setTab('standings')}>

            Full standings ›

          </button>

        </div>

        <div className="standingsHeader">

          <span>RK</span><span>TEAM / OWNER</span><span>PTS</span>

        </div>

        <div className="miniRows">

          {sorted.map((o, i) => (

            <OwnerRow

              key={o.id}

              league={league}

              owner={o}

              rank={i + 1}

              detailed

              leader={i === 0}
              bottom={i === sorted.length - 1}

            />

          ))}

        </div>

      </section>

      <section className="card scoringCard">

        <div className="cardHeader">
          <div className="sectionTitle">HOW SCORING WORKS</div>
          <button className="textButton" onClick={() => setTab('rules')}>League rules ›</button>
        </div>

        <div className="scoreRules">

          <div><b>↑ 1 POINT</b><span>PER NFL WIN</span></div>

          <div><b>= 0.5 POINT</b><span>PER NFL TIE</span></div>

        </div>

        <div className="payouts">

          <div className="topPayout">

            🏆 <strong>TOP SCORE</strong><b>50%</b><span>OF THE POT</span>

          </div>

          <div className="bottomPayout">

            🔥 <strong>LOWEST SCORE</strong><b>50%</b><span>OF THE POT</span>

          </div>

        </div>

      </section>

    </div>

  );

}


const weekThreeSections = [
  [
    "🚨 ART HAS ACCIDENTALLY BUILT A CONTENDER",
    "Takin Da Browns to Da Super Bowl | 6 points | Week 3: 3–0",
    "Cleveland. Indianapolis. Las Vegas.\n\nWhen Art drafted those three teams, nobody asked about his strategy.\n\nWe asked if he needed a ride home.\n\nNow all three won in the same week.\n\nArt has six points and is one behind Rico.\n\n**This man ordered the basement and got upgraded to a suite.**\n\nThe Browns are contributing. The Raiders are undefeated. The Colts helped.\n\nThat roster looked like three check-engine lights. Apparently it’s a Ferrari.\n\nArt, if you were trying to finish last, this is a deeply embarrassing performance.\n\nPlease take your winning somewhere else. You’re upsetting the people who actually tried."
  ],
  [
    "👑 RICO: WE’VE LET THIS GO ON LONG ENOUGH",
    "Jed York | 7 points | Week 3: 2–1",
    "Rico is still in first.\n\nThree weeks ago, that was a funny little accident.\n\nNow it’s becoming a workplace issue.\n\nBuffalo won. Chicago won. Seattle lost, presumably to keep Rico humble.\n\nIt did not work.\n\nThe Bears beat David’s Eagles on Monday night, so Rico got to watch his own total rise while David sat there holding the remote like it owed him money.\n\n**Rico has reached the stage where he might start giving advice.**\n\nWe cannot allow this.\n\nIf he says “the key is trusting your draft board,” somebody unplug the Wi-Fi."
  ],
  [
    "😤 DAVID WOULD LIKE TO SPEAK TO THE MANAGER",
    "Salvadorks | 6 points | Week 3: 1–2",
    "David drafted Baltimore, Cincinnati and Philadelphia.\n\nThat sounds like a serious person making serious football decisions.\n\nArt drafted Cleveland, Indianapolis and Las Vegas.\n\nThat sounds like the itinerary for a regrettable bachelor party.\n\n**They have the same number of points.**\n\nDavid did the research. Art apparently shook a Magic 8 Ball until it said “Browns.”\n\nNow David has to share the six-point table with him.\n\nThere is no refund policy, David. We checked."
  ],
  [
    "🚂 ROD: “I CHO CHO CHOOSE… WHATEVER’S HAPPENING”",
    "I cho cho choose u | 5 points | Week 3: 2–1",
    "Rod owns Denver, the Rams and the Giants.\n\nThe Giants won.\n\nWe’ll give you a moment.\n\nRod also had Denver playing the Rams, which meant he could spend the entire game yelling:\n\n**“LET’S GO!”**\n\nImmediately followed by:\n\n**“WHAT THE HELL ARE YOU DOING?”**\n\nHe’s watching football with the emotional stability of a printer that says there’s a paper jam when there is no paper jam.\n\nStill, two wins put him at five points.\n\nRod’s train is moving up the standings. Whether he bought a ticket for that direction remains unclear."
  ],
  [
    "📉 ANTHONY HAS BEEN RETURNED TO FACTORY SETTINGS",
    "Quest for Shiva | 5 points | Week 3: 1–2",
    "Last week, Anthony went 3–0.\n\nThis week, he went 1–2.\n\nApparently the premium subscription expired.\n\nKansas City delivered. Dallas and New England sent their apologies in the form of absolutely nothing.\n\nAnthony went from “everybody needs to watch out” to “there’s still a lot of football left” in seven days.\n\n**“There’s still a lot of football left” is fantasy football for “please stop looking at me.”**"
  ],
  [
    "🏄 ANDY IS CURRENTLY WINNING A FREE NOTHING",
    "SurferGuy 69 | 4 points | Week 3: 1–2",
    "San Francisco is doing the work.\n\nGreen Bay and the Chargers are the other two guys in the group project who say:\n\n**“Just put all our names on it.”**\n\nAndy has four points.\n\nToo many to feel good about the Bottom.\n\nToo few to feel good about the Top.\n\nHe has successfully found the exact temperature of room-temperature water.\n\nSurferGuy 69 isn’t catching a wave.\n\nHe’s standing in the pool while the lifeguard asks if he’s getting in or getting out."
  ],
  [
    "⚖️ BERNARDO: AN INDEPENDENT INVESTIGATION HAS CLEARED ME",
    "Tua in the Pink | 3 points | Week 3: 1–2",
    "As commissioner, I would like to address concerns about my three-point total.\n\nI built the site.\n\nI maintain the standings.\n\nI write the newsletter.\n\n**Apparently choosing three useful football teams was where I decided to draw the line.**\n\nAtlanta won this week, which was nice.\n\nArizona and Carolina continue to provide character development.\n\nI am not struggling.\n\nI am gathering material.\n\nUnfortunately, the material is me."
  ],
  [
    "🪑 KEN: PLEASE REMAIN SEATED",
    "Kick Names, Take Ass | 3 points | Week 3: 1–2",
    "Ken started the season near the top.\n\nThen went 0–3.\n\nThen added one win.\n\nThis isn’t a championship run. It’s a shopping cart with one bad wheel.\n\nPittsburgh contributed while the Jets and Titans continued their unpaid internships.\n\n“Kick Names, Take Ass” sounds aggressive.\n\nAt three points, we may need to rebrand:\n\n**“Take a Number, Have a Seat.”**"
  ],
  [
    "💀 ROB: DETROIT HAS VIOLATED THE PLAN",
    "Japilino | 2 points | Week 3: 1–2",
    "Rob was putting together a respectable Bottom campaign.\n\nThen Detroit won.\n\nYou hate to see an organization undermine its owner like that.\n\nHouston and Tampa Bay understood the assignment.\n\nDetroit showed up early, finished the work and ruined everything for the group.\n\nRob is still tied for the lowest point total, but this kind of initiative cannot continue.\n\n**There is no “W” in “Japilino.”**\n\nPlease respect the branding."
  ],
  [
    "🪦 JOHN: FOOTBALL IS LIFE, AND LIFE NEEDS TO CALM DOWN",
    "Football is Life | 2 points | Week 3: 1–2",
    "John opened the season with zero wins.\n\nBeautiful work. Clear vision. Strong execution.\n\nThen he won a game in Week 2.\n\nNow another in Week 3.\n\nJohn, this is how bad habits start.\n\nWashington beat Seattle, which helped John while hurting Rico.\n\nFor one brief moment, John was a public servant.\n\nUnfortunately, the payment was a point he may not have wanted.\n\n**John and Rob are now tied at the Bottom, like two guys politely holding the door for each other.**\n\n“No, you finish last.”\n\n“No, please. After you.”\n\nMeanwhile, the rest of us are paying $20 to watch this."
  ]
];
const weekThreeDamage = [["Rico","2–1",7,"Becoming unbearable"],["David","1–2",6,"Requesting a supervisor"],["Art","3–0",6,"Failed successfully"],["Anthony","1–2",5,"Free trial expired"],["Rod","2–1",5,"Train going somewhere"],["Andy","1–2",4,"Participation certificate"],["Bernardo","1–2",3,"Investigating himself"],["Ken","1–2",3,"Waiting to be seated"],["Rob","1–2",2,"Filing a complaint against Detroit"],["John","1–2",2,"Developing a winning problem"]];
function NewsletterParagraphs({ text }) {
  return text.split('\n\n').map((paragraph, i) => (
    <p key={i}>{paragraph.split('**').map((part, j) =>
      j % 2 ? <strong key={j}>{part}</strong> : part
    )}</p>
  ));
}



const weekSevenSections = [["🧾 Ken: Finally, a satisfied customer.","Ken dropped Pittsburgh and added Philadelphia for $10.\n\nPittsburgh won. Philadelphia lost.\n\n**That is excellent customer service.**\n\nThe Jets and Titans also lost, completing an intentional **0–3** week. Ken stays at **seven points**.\n\nLast week, we questioned his direction. This week, he provided a receipt.\n\nKen didn’t buy the Eagles because he believed in them. He bought them because he believed they could disappoint him consistently.\n\nMost Eagles fans pay money and get angry when Philadelphia loses.\n\nKen pays money and says, “Perfect. Same time next week?”\n\n**“Kick Names, Take Ass” has officially become “Take Losses, Keep Receipts.”**"],["🚂 Rod: THE TRAIN HAS LEFT THE GROUP CHAT.","Denver won. The Rams won. The Giants won in overtime.\n\n**3–0. Twelve and a half points. Second place by total points.**\n\nWe’ve spent weeks mocking Rod’s little train.\n\nIt turns out we were standing on the tracks.\n\nRod is now just **1.5 points behind Rico**, and he got there without replacing half his roster or opening a customer-service case.\n\nThe Giants needed overtime, presumably because even they wanted a moment to confirm they were contributing to something successful.\n\n“I cho cho choose u” is no longer a cute team name.\n\nIt’s the last thing Rico hears before checking his rearview mirror."],["👑 Rico: Still first. Still available for interviews.","Chicago won. Seattle won. Buffalo had a bye.\n\n**Two points. Fourteen total.**\n\nBoth victories came against Anthony’s teams: the Bears beat New England, and Seattle beat Kansas City.\n\nRico didn’t just protect his lead. He personally stood in Anthony’s driveway and blocked him from leaving.\n\nBuffalo took the week off, and Rico still earned two points. This is going to make him absolutely impossible at the next gathering.\n\nThe parked-car podcast now has a waiting list.\n\nIt’s mostly people waiting for him to move his car."],["💳 David: Bought the empty chair’s entire scouting department.","David dropped Philadelphia for Minnesota and Baltimore for Jacksonville.\n\nMinnesota won. Jacksonville had a bye. Cincinnati—the one team he kept—beat Baltimore **35–13**.\n\n**Two points. Eleven total.**\n\nThat’s right. David’s remaining original team beat the team he fired.\n\nAnd Andy was the guy who hired it.\n\nDavid didn’t just clean house. He sent his old employee to the competition with a reference letter that said, “Great attitude.”\n\nMinnesota delivered a point immediately. Jacksonville took paid time off.\n\nTwenty dollars spent, one new-team point received, and somehow David is still this week’s most responsible shopper."],["🏄 Andy: The return window has closed.","Green Bay lost. San Francisco lost. Newly acquired Baltimore lost.\n\n**0–3. Still eleven points.**\n\nLast week, Andy swept and looked like the smartest man in the league.\n\nThis week, he picked up something David left on the curb and discovered why it was outside.\n\nBaltimore lost to David’s Bengals. That’s a particularly rude welcome gift.\n\nAndy also dropped Carolina, which lost, so his $10 move successfully replaced one loss with another.\n\n**Same disappointment. New helmet.**\n\nKen paid $10 for zero points on purpose.\n\nAndy may want to borrow that explanation."],["🗡️ Anthony: Dallas was the responsible one. Seek shelter.","New England lost. Kansas City lost. Dallas beat Philadelphia on Monday.\n\n**One point. Twelve total.**\n\nThe Cowboys saved Anthony’s week.\n\nPlease read that sentence slowly. We are all processing it.\n\nKansas City scored three points against Seattle. Three. An entire professional football operation produced one successful kick.\n\nAnthony spent the weekend waiting for his dependable teams to help, then had to accept a rescue from Dallas.\n\nThat’s like your designated driver getting drunk and your irresponsible cousin showing up with a car seat and bottled water."],["⚖️ Bernardo: I would like my apology in writing.","Atlanta beat Andy’s previously unbeaten 49ers. Arizona lost. The Chargers had a bye.\n\n**One point. Seven total.**\n\nAfter two weeks of hearing about Andy’s superior decision-making, my Falcons handed him a loss.\n\nDid it solve all my problems? No.\n\nDid I enjoy it an unreasonable amount? That’s between me and my spiritual adviser.\n\nThe Chargers finally made it through a weekend without losing.\n\nThey did not play.\n\nWe are celebrating achievable goals in this household."],["🚽 Art: Cleveland is carrying the groceries again.","The Browns won. The Colts lost. The Raiders lost.\n\n**One point. Ten total.**\n\nArt’s team name promised to take the Browns to the Super Bowl.\n\nInstead, the Browns are taking Art to basic respectability while the Colts and Raiders ask if they can stop for snacks.\n\nTen points puts him in that uncomfortable neighborhood where you’re too successful to chase the Bottom and too far behind to start acting like Rico.\n\nThe good news: nobody is acting like Rico.\n\nOne is already plenty."],["📈 Rob: Your Bottom application has been withdrawn.","Detroit won. Tampa Bay won. Houston lost.\n\n**Two points. Eight total.**\n\nRob has collected **six points in three weeks**.\n\nFor a man who recently looked like a Bottom contender, that’s a concerning amount of personal growth.\n\nTampa Bay scored **43 points** against Carolina. Rob only needed one league point, but apparently the Buccaneers wanted to make sure the damage was permanent.\n\nJohn has stopped worrying about him.\n\nKen has started waving at him from below.\n\nRob is now climbing toward the league’s most crowded destination: **too good to lose, too average to get paid.**"],["🪦 John: Miami has violated company policy.","Miami won. New Orleans lost. Washington had a bye.\n\n**One point. Four and a half total. Still alone at the Bottom.**\n\nThe Dolphins finally contributed, which John may classify as an unauthorized transaction.\n\nFortunately, the Saints lost to the now-unowned Steelers.\n\nPittsburgh won after Ken dropped it. Philadelphia lost after Ken added it. John can see the competition getting organized.\n\nFor the first time, somebody else is taking failure seriously.\n\nJohn remains **2.5 points below Ken and Bernardo**, but he can no longer assume everyone chasing him is merely incompetent.\n\nSome of us have a plan.\n\nKen even paid for his."]];
const weekSevenStandings = [["Rico",2,14],["Rod",3,12.5],["Anthony",1,12],["Andy",0,11],["David",2,11],["Art",1,10],["Rob",2,8],["Bernardo",1,7],["Ken",0,7],["John",1,4.5]];
const weekSevenAwards = [["Best Purchase","Ken. Ordered a loss. Received the deluxe package."],["Fastest Shipping","Minnesota. David’s point arrived before the buyer’s remorse."],["Most Questionable Reference Check","Andy. “David said Baltimore was available.”"],["Outstanding Public Transportation","Rod. Three stops, three wins."],["Unexpected Emergency Contact","Dallas. Anthony had nobody else to call."],["Unauthorized Initiative","Miami. John will address this at the next staff meeting."]];

const weekEightSections = [["Rico: Monday Night Me-ball","Buffalo won. Then Chicago beat Seattle 34–17 on Monday night.\n\nRico owns all three.\n\nMost owners watch Monday Night Football wondering whether their team will win. Rico watched wondering which of his teams would be sending the thank-you card.\n\nHe could yell “LET’S GO!” on every possession and technically remain loyal.\n\nTwo more points. Sixteen total. The rest of us are playing fantasy football; Rico apparently purchased the broadcast rights."],["Rod: Please keep your hands inside the playoff chase","Denver and the Rams both won while the Giants took the week off.\n\nTwo points from two active teams. Efficient. Professional. Deeply irritating.\n\nRod reaches 14.5 and stays close enough to Rico to make every notification annoying.\n\nThe Giants’ contribution was staying home and touching nothing. Every group project needs someone who recognizes their strengths."],["Anthony: New England has requested better coworkers","The Patriots won. Dallas and Kansas City lost.\n\nImagine telling Anthony before the season that his weekend would involve thanking New England for cleaning up after the Cowboys and Chiefs.\n\nDallas lost in overtime, which is a considerate way to ruin a Sunday: first consume the entire afternoon, then charge extra minutes for the disappointment.\n\nAnthony adds one and reaches 13. The roster has name recognition. This week, only one name answered attendance."],["David: The shopping spree produces a receipt worth keeping","Cincinnati and Jacksonville won. Minnesota lost.\n\nTwo points move David to 13, level with Anthony.\n\nJacksonville beat Indianapolis 42–7, which means David’s new purchase arrived fully assembled and immediately started bullying Art.\n\nMinnesota provided the reminder that even a paid upgrade can come with a free trial of regret.\n\nStill, four points over the last two weeks is a respectable return. David is now dangerously close to saying, “I told you those moves would work,” at a volume nobody requested."],["Andy: Baltimore’s customer service line is experiencing high call volume","Green Bay won. Baltimore lost. San Francisco had a bye.\n\nAndy paid $10 to add the Ravens, and they have now delivered two losses in two weeks.\n\nThat would be excellent value if he had ordered Ken’s subscription.\n\nGreen Bay gets Andy to 12. Baltimore gets him to the part of the receipt that explains all sales are final.\n\nAt least the 49ers didn’t cause trouble. They weren’t there, but at this point availability is overrated."],["Art: The Raiders are the responsible adult","Las Vegas won. Cleveland and Indianapolis lost.\n\nThe Colts lost by 35. The Browns scored six.\n\nWhen the Raiders are the team stabilizing your household, somebody should probably check the smoke detectors.\n\nArt reaches 11, courtesy of Las Vegas, and spends another week managing a roster that feels like three separate insurance claims."],["Rob: Passing is apparently optional","Detroit and Tampa Bay both won. Houston had the week off.\n\nTampa beat Atlanta 16–0 **without completing a single pass**.\n\nRob got a standings point from an offense running on airplane mode.\n\nSome teams need an elite quarterback, explosive receivers, and a sophisticated passing scheme. Against Bernardo, Tampa needed directions to the handoff.\n\nRob climbs to 10. His roster is beginning to look organized, which must be unsettling for everyone who remembers it earlier this season."],["Bernardo: The commissioner would like this paragraph removed","Arizona won. Atlanta and the Chargers lost.\n\nOne point. Eight total.\n\nThe Falcons knew Tampa wasn’t completing passes and still couldn’t stop the running game.\n\nAt some point the defensive meeting must have been:\n\n“Any chance they throw here?”\n\n“Why? We haven’t stopped the other thing.”\n\nArizona’s victory prevented a complete disaster. Unfortunately, “prevented a complete disaster” is becoming the official slogan of Bernardo’s season."],["Ken: Six losses. Ten dollars. One satisfied customer.","Philadelphia lost. The Jets lost. Tennessee lost.\n\nAnother 0–3 week.\n\nKen deliberately dropped Pittsburgh and paid $10 to pick up Philadelphia because he is chasing the bottom prize. Since then, his roster has produced six losses in six games.\n\nPittsburgh won again this week, making the decision look even better.\n\nSome owners pay for potential. Ken paid for a reliable decline and received tracking updates.\n\nTennessee scored 36 and the Jets scored 33, which must have caused a brief panic. Fortunately, both remembered the assignment.\n\nKen stays at seven. The tank has passed inspection."],["John: An unauthorized improvement","Washington won. Miami lost. New Orleans had a bye.\n\nJohn moves to 5.5 and still occupies last place, but Ken is now only 1.5 points away.\n\nWashington’s victory was an act of workplace insubordination.\n\nJohn has spent weeks establishing himself at the bottom, only to discover that Ken has purchased specialized equipment and is digging toward him.\n\nThis is no longer a comfortable basement apartment. Someone is drilling through the ceiling."]];
const weekEightStandings = [["Rico",2,16],["Rod",2,14.5],["Anthony",1,13],["David",2,13],["Andy",1,12],["Art",1,11],["Rob",2,10],["Bernardo",1,8],["Ken",0,7],["John",1,5.5]];
const weekEightAwards = [["Employee of the Week","Green Bay, for being the only active part of Andy’s roster that helped."],["Best Money Spent","Ken’s $10. Six losses and no complaints."],["Most Economical Offense","Tampa Bay. Passing budget: $0."],["Conflict of Interest Award","Rico watching Bears–Seahawks."],["Please Stop Helping Award","Washington, presented reluctantly by John."],["Commissioner’s Discretion Award","Bernardo declining to elaborate."]];

const weekNineSections = [["John: The Saints have violated the lease","John entered the week with a comfortable 1.5-point cushion over Ken.\n\nThen New Orleans beat Cleveland **23–22 in overtime**, because apparently the Saints have no respect for what John is trying to build.\n\nMiami and Washington lost like responsible employees. New Orleans stayed late and ruined the project.\n\nJohn still leads the Bottom race at **6.5**, but Ken is now only half a point away.\n\nThat isn’t breathing room. That’s two grown men sharing an armrest."],["Ken: Tennessee couldn’t lose, so it stayed home","Philadelphia lost. The Jets lost. Tennessee had a bye.\n\nZero points. Another successful week at the office.\n\nSince Ken paid $10 to replace Pittsburgh with Philadelphia, his active teams have gone **0–8**.\n\nEight losses. Ten dollars.\n\nYou can’t even get lunch that consistently disappointing for ten dollars anymore.\n\nThe Eagles have now lost all three games since Ken picked them up. At this point, he should leave a five-star review:\n\n“Product performs exactly as advertised. Would recommend to an enemy.”\n\nKen stays at **7**, just half a point from the basement throne."],["Bernardo: Why pay for losing when you can manufacture it yourself?","Atlanta lost. Arizona lost. The Chargers lost.\n\nA spotless **0–3**.\n\nAtlanta scored 17, Arizona scored three, and the Chargers gave up 44. Together, they assembled the football equivalent of a check-engine light.\n\nBernardo stays at **8**, only 1.5 points above John.\n\nKen spent $10 improving his losing operation. Bernardo traded for the Chargers and has received nothing but losses since.\n\nThat’s commissioner-level procurement.\n\nThe only problem is the commissioner also writes the newsletter, and somehow this paragraph keeps making it through editorial review."],["Art: Please hold the elevator","Cleveland lost. Indianapolis lost. Las Vegas lost.\n\nArt adds **zero** and remains at **11**, allowing Rob to pass him in the standings.\n\nMore importantly, Cleveland lost directly to John’s Saints.\n\nThat game was a masterpiece for Art’s Bottom ambitions: his own team avoided a point while forcing one onto the guy in last place.\n\nCleveland even went to overtime before losing by one. That’s commitment to making absolutely everyone uncomfortable.\n\nArt is still 4.5 points from the bottom, but a clean 0–3 week is how you announce:\n\n“I’ve reviewed the other prize, and I would like to change departments.”"],["Rico: Three wins and a formal complaint from the rest of us","Seattle won. Chicago won. Buffalo won.\n\n**3–0. Nineteen points.**\n\nLast week, Rico owned both sides of Monday Night Football. This week, he simply won every game.\n\nAt some point, we need to ask whether he drafted these teams or obtained the answer key.\n\nBuffalo’s Monday night win over David’s Vikings was particularly considerate. Rico waited until the very end of the week to make the gap larger.\n\nThat’s the fantasy-football version of holding the elevator door open, making eye contact, and pressing “close.”"],["Rod: A perfect week earns absolutely no peace","Denver won. The Rams won. The Giants won.\n\nRod goes **3–0**, reaches **17.5**, and remains exactly 1.5 points behind Rico.\n\nImagine doing everything correctly and gaining nothing on the leader.\n\nRod ran up the escalator and discovered Rico had installed another escalator.\n\nStill, the train is moving. Unfortunately, Rico appears to own the tracks."],["Anthony: New England has been removed from the employee appreciation email","Dallas and Kansas City won. New England lost.\n\nLast week, the Patriots were the only team holding Anthony’s operation together.\n\nThis week, Green Bay hung **45** on them.\n\nApparently, receiving praise in this newsletter comes with an immediate performance decline.\n\nAnthony reaches **15**, tied with David. The Cowboys and Chiefs did their jobs, which allowed him to enjoy a normal football Sunday for approximately seven minutes before checking Rico’s score."],["David: His old team now disappoints someone else","Jacksonville beat Baltimore **33–10**.\n\nDavid dropped Baltimore, bought Jacksonville, and then watched his new team beat up the one he returned.\n\nAndy now owns Baltimore.\n\nThat’s not just winning a transaction. That’s selling someone a used car and passing them on the freeway while they’re waiting for a tow truck.\n\nCincinnati also won, giving David two points and **15 total**.\n\nMinnesota lost Monday night, because even a successful shopping trip usually includes one item you regret buying."],["Andy: Two good teams and a monthly reminder","Green Bay won. San Francisco won. Baltimore lost.\n\nTwo points take Andy to **14**.\n\nGreen Bay scored 45. San Francisco scored 38. Baltimore scored 10 and asked if that was enough to participate.\n\nThe Ravens have now gone **0–3 since Andy paid $10 to add them**.\n\nKen has been paying for losses on purpose. Andy appears to have selected the same package without reading the description.\n\nAt least his other two teams are strong enough to drag Baltimore through the group project."],["Rob: Congratulations on your promotion to the middle","Detroit won. Houston won. Tampa Bay lost.\n\nRob adds two, reaches **12**, and passes Art.\n\nHouston put up **44 against Bernardo’s Chargers**, which is a very aggressive way to ask the commissioner to update the standings.\n\nRob is now seven points behind Rico and 5.5 above John.\n\nThat is prime middle-management territory: enough responsibility to keep checking the website, not enough progress toward either prize to sleep well.\n\nThe bottom four are trying to lose. Rob keeps winning just enough to make both prizes inconvenient."]];
const weekNineStandings = [["Rico",3,19],["Rod",3,17.5],["Anthony",2,15],["David",2,15],["Andy",2,14],["Rob",2,12],["Art",0,11],["Bernardo",0,8],["Ken",0,7],["John",1,6.5]];
const weekNineAwards = [["Best Value","Ken—eight losses since his $10 roster upgrade."],["Most Expensive Misunderstanding","Andy—also paid $10, apparently received Ken’s order."],["Hostile Work Environment","John’s Saints winning in overtime."],["Best Return Policy","David replacing Baltimore with the team that just beat Baltimore."],["Perfect Attendance, Zero Productivity","Bernardo and Art, both 0–3."],["Most Frustrating Perfect Week","Rod—three wins, zero ground gained."],["Please Consider a Hobby","Rico—19 points is enough. Go outside."]];
const weekTenStandings = [["Rico",2,21],["Rod",1,18.5],["David",3,18],["Anthony",1,16],["Andy",1,15],["Rob",1,13],["Art",2,13],["Bernardo",1,9],["John",1,7.5],["Ken",0,7]];

const weekElevenSections = [["Ken: Ten consecutive losses, then somebody calls quality control","Philadelphia won. The Jets won. Tennessee lost.\n\n**Two points. Nine total. Basement privileges revoked.**\n\nKen spent $10 building a losing machine, enjoyed ten consecutive losses from his active teams, and then watched two of them win on the same Sunday.\n\nThat’s what happens when the warranty expires.\n\nThe Eagles beat the Steelers 19–16. The Jets beat the Chargers 27–24. Tennessee scored 30 but still managed to lose by 21, which is the kind of commitment Ken expects from his employees.\n\nLast week Ken had the key to last place. This week John changed the locks while Ken was watching the Jets."],["John: Somehow, winning still gets him last place","Miami lost. New Orleans lost. Washington won.\n\nFor the **third straight week**, exactly one of John’s teams won.\n\nJohn keeps trying to lose quietly, and one team keeps showing up with a certificate of achievement.\n\nMonday night was particularly cruel. Cincinnati took the lead with 46 seconds remaining. Then Washington drove downfield and kicked the winner as time expired.\n\nWashington celebrated. David lost a point he thought he had. John gained a point he didn’t want.\n\nOne field goal. Two unhappy league owners. Excellent efficiency.\n\nBut because Ken earned two points, John returns to last place at **8.5**.\n\nHe won the Bottom lead by being slightly less successful than someone else. Finally, a competition that understands him."],["Bernardo: The Chargers have apologized for last week","Arizona lost. The Chargers lost. Atlanta had a bye.\n\n**Zero points. Still nine.**\n\nLast week, Los Angeles ruined Bernardo’s evening by winning its first game. This week, the Chargers returned to normal and handed Ken’s Jets a victory.\n\nThat’s a beautiful result for Bernardo: his own team loses, and a Bottom rival gets an unwanted point.\n\nFor one afternoon, the Chargers functioned exactly as commissioned.\n\nAtlanta didn’t play, which spared everyone three hours and produced the same number of league points.\n\nBernardo and Ken are now tied, half a point above John. The basement has become a bidding war where everybody keeps lowering the offer."],["Rob: His former teams would like to thank him for the opportunity","Rob traded Houston to Rod and Detroit to Andy.\n\n**Houston won. Detroit won.**\n\nIn return, Rob received the Giants and Ravens.\n\n**The Giants won. Baltimore lost.**\n\nThe Giants saved Rob from a complete disaster. Baltimore supplied the familiar experience Andy had carefully packed in the box.\n\nBut the truly personal part?\n\nDetroit beat **Rob’s remaining team, Tampa Bay, 31–21**.\n\nThe Lions didn’t just leave Rob. They came back to collect their things and beat up the roommate.\n\nRob finishes with **14**. His old roster would have earned two points; his new one earned one.\n\nNobody is saying the trades were a mistake.\n\nWe are saying Andy and Rod should probably send a Thanksgiving card."],["Andy: Please keep Rob’s number","Detroit won. San Francisco won. Green Bay had a bye.\n\nTwo points take Andy to **17**.\n\nHis newly acquired Lions delivered immediately. The Ravens he sent away continued losing, this time to an unowned team.\n\nAndy spent weeks paying for Baltimore’s disappointment, then convinced Rob to take over the subscription.\n\nThere was no trade fee. Apparently, the emotional damage transfers for free."],["Rod: Houston clocks in before the welcome email arrives","Rod’s new Texans beat Indianapolis **26–3** on Thursday. Denver also won, while the Rams had a bye.\n\nTwo points. **20.5 total.** Still 2.5 behind Rico.\n\nHouston scored its first point for Rod before most of the league had finished remembering who traded what.\n\nThe Giants also won for Rob, so that particular swap produced a point on both sides.\n\nA mutually beneficial trade. In this league.\n\nWe’ll allow it once, but it’s terrible for the newsletter."],["Rico: The new purchase loses to the guy trying to lose","Buffalo won. Chicago won. Pittsburgh lost.\n\nRico reaches **23** and remains first.\n\nBut let’s discuss that $10 Steelers purchase.\n\nRico dropped Seattle, which had a bye, and picked up Pittsburgh, which lost. Same zero points. More paperwork.\n\nEven better: Pittsburgh lost to **Ken’s Eagles**.\n\nRico wanted a win. Ken wanted a loss. The NFL examined both requests and rejected them in the same game.\n\nThat’s a level of customer service usually reserved for the airport.\n\nFortunately for Rico, Buffalo and Chicago remain dependable enough to cover his shopping habits."],["David: Last week’s receipt has been entered into evidence","Cincinnati lost. Jacksonville lost. Minnesota lost.\n\n**0–3. Still 18.**\n\nLast week, David’s teams scored 108 combined points and swept the week.\n\nThis week, they scored 48 combined and lost all three.\n\nSeven days ago, David was preparing a presentation titled “Why My Moves Worked.”\n\nThis week, the file is called “Draft—Do Not Distribute.”\n\nJacksonville lost to Rob’s new Giants. Minnesota lost to Andy’s 49ers. Cincinnati waited until Monday night to complete the group project.\n\nDavid remains only half a point behind Rod’s **Week 10 total**, which is less useful than it sounds."],["Anthony: Dallas has discovered that 51 is more than 40","Dallas and Kansas City won. New England had a bye.\n\nTwo points bring Anthony to **18**, tied with David.\n\nLast week Dallas scored 40 and lost. This week the Cowboys scored **51** and won.\n\nApparently, the coaching adjustment was “more.”\n\nKansas City added a comfortable win over Arizona. New England stayed home, wisely choosing not to interfere.\n\nAnthony has caught David without purchasing anything. David would prefer we stop mentioning that."],["Art: A successful week of absolutely nothing","Indianapolis lost. Las Vegas lost. Cleveland had a bye.\n\nZero points. Still **13**.\n\nArt is 4.5 points above John, so the Bottom campaign remains a long-term project. But this was progress: no wins, no movement upward, no surprise acts of competence.\n\nThe Colts scored three points. That’s almost impressively considerate.\n\nCleveland contributed by remaining unavailable. Art should consider listing “bye week” as a fourth team."],["The available-team table","**Carolina:** Beat Baltimore **35–33** and improved to **5–5**.\n\n**Seattle:** Bye.\n\nCarolina earned one point for absolutely nobody.\n\nThe empty chair matched Rob’s new roster and outscored David, Art, and Bernardo.\n\nAt this rate, the chair is going to ask for a team name."]];
const weekElevenStandings = [["Rico",2,23],["Rod",2,20.5],["David",0,18],["Anthony",2,18],["Andy",2,17],["Rob",1,14],["Art",0,13],["Bernardo",0,9],["Ken",2,9],["John",1,8.5]];
const weekElevenAssignments = [["Rico","Bring the main dish. You can afford it."],["Rod","Bring Houston. Apparently, it’s ready early."],["Andy","Bring a thank-you card for Rob."],["David","Bring last week’s newsletter. It’s much nicer to you."],["Anthony","Bring 51 of whatever you’re bringing. Forty wasn’t enough."],["Rob","Bring the trade paperwork. We have questions."],["Art","Bring three points. Indianapolis has leftovers."],["Bernardo","Bring nothing. Another excellent week."],["Ken","Bring the basement key back."],["John","Host. You just got your place back."]];
const weekTwelveSections = [["👑 Rico: The $10 investment heard around the league","Rico went shopping, returned Seattle and picked up Pittsburgh. Rico would like everyone to know that he accepts investment questions during normal business hours."],["🐎 Rod: Denver owes you an apology","Rod is chasing Rico for first place. Denver apparently decided to observe Thanksgiving by fasting from the end zone."],["🦁 Andy: Thanks for nothing","Andy probably spent Thanksgiving watching football, looking at his plate and realizing the turkey wasn't the only thing getting cooked. As our two-time champion, Andy knows what it takes to win. Unfortunately, his teams appear to be unfamiliar with his résumé."],["🤝 David and Anthony: Get a room","These two entered the week tied at 18 points. At this point, we're considering combining their names into **Davanthony** and saving space on the standings page. This is a fantasy football league, not an anniversary dinner."],["🔄 Rob: The Trade Deadline Costco","Rob has been exchanging NFL teams as if he has a 90-day return policy. The Giants. The Texans. The Ravens. The Lions. At this point, even his teams probably don't know who their owner is. Make nine questionable transactions and get your tenth questionable transaction free."],["🛋️ Art: The comfortable middle","Art has essentially booked a vacation at the Winners League Resort & Spa, where the amenities include free newsletters and absolutely no prize money."],["🚽 Bernardo, Ken and John: The Toilet Bowl","**Bernardo:** The Commissioner created a website, tracks transactions, updates standings and writes newsletters, all while actively trying to finish last. That's an extraordinary amount of administrative work to prove you're bad at something.\n\n**Ken:** Dropped Pittsburgh to acquire Philadelphia. The basement has become a full-time job with no benefits.\n\n**John:** Entered the week in last place. While everyone else is trying to climb the mountain, John is applying for a mining permit.\n\nEvery unexpected touchdown is a personal tragedy."],["🛒 The Winners League Animal Shelter","**Seattle Seahawks:** Recently surrendered by Rico. House-trained but suffers from separation anxiety.\n\n**Carolina Panthers:** Still available for adoption. Occasionally bites expectations.\n\nAdoption fee: $10. Veterinary bills and emotional damage not included."],["🏅 Week 12 Special Awards","Financial Advisor: Rico. Frequent Shopper: Rob. Best Couple: David & Anthony. Most Comfortable Seat: Art. Excellence in Failure: John. Customer Service Complaint: Ken. Best Website, Questionable Team Management: Bernardo. Thanksgiving Hangover: Andy. Most Likely to Unsubscribe from Denver: Rod."]];
const weekThirteenSections = [["👑 Rico: The NFL's Landlord","Rico continues to collect points from his tenants in Chicago and Pittsburgh.\n\nBuffalo, however, lost to New England despite the Patriots getting penalized on consecutive plays for having too many men on the field.\n\nThe Bills couldn't score from the one-yard line.\n\nApparently, Buffalo's offensive coordinator was using Apple Maps.\n\nMeanwhile, Pittsburgh beat Houston 13–10, giving Rico another point at Rod's expense.\n\nRico is now collecting points directly from his closest competitor. That's not fantasy football anymore. That's organized taxation."],["🐎 Rod: The Mile High Emotional Support Group","Remember when Miami beat Denver 70–20 in 2023?\n\nDenver remembered.\n\nThe Broncos demolished Miami 41–10 on Sunday.\n\nUnfortunately, Houston and the Rams both lost, meaning Rod's other two teams contributed approximately the same amount as the guy who brings napkins to the company potluck.\n\nRod's championship strategy currently consists of Bo Nix and a strongly worded prayer."],["🦁 Andy: Somebody Woke Up Grandpa","Detroit. Green Bay. San Francisco.\n\nThree wins!\n\nOur two-time champion has apparently located his password to the Winners League.\n\nSan Francisco's Dre Greenlaw even intercepted a pass and immediately fumbled it back to the Giants.\n\nThat's the football equivalent of winning a raffle and accidentally throwing away the ticket.\n\nThe 49ers still won.\n\nAndy would like everyone to know that reports of his championship demise were greatly exaggerated.\n\nThe Commissioner would like everyone to stop encouraging him."],["🐆 David: Jacksonville's Wet Floor Incident","Jacksonville jumped out to a 9–0 lead against Chicago.\n\nThen their kick returner dropped the football without anyone touching him.\n\nEven the rain was credited with better defensive production than Jacksonville.\n\nThe Jaguars never scored again.\n\nMeanwhile, Cincinnati lost to Cleveland, but Justin Jefferson rescued David's weekend with 13 catches for 219 yards.\n\nDavid should send Jefferson a Christmas card containing a handwritten apology for the other two teams."],["🤠 Anthony: The Department of Excess Personnel","New England received consecutive penalties for having too many players on the field.\n\nAnthony's Patriots apparently misunderstood the concept of a 12th man.\n\nSomehow, they still beat Buffalo.\n\nKansas City also took care of business against the Rams.\n\nPatrick Mahomes and the Patriots are doing their part to keep Anthony in contention.\n\nAnthony's Christmas wish is simple: more victories and fewer occasions where his teams need to count to eleven."],["🔄 Rob: The Winners League Return Center","Tampa Bay won. The Giants lost. Baltimore took the week off.\n\nConsidering Rob's transaction history, Baltimore probably requested the bye week to figure out whether Rob still owned them.\n\nThe Giants lost despite San Francisco literally handing them back an interception.\n\nWhen your opponent gives you the football twice on the same play and you still lose, perhaps football isn't your calling.\n\nRob has officially qualified for the Winners League Executive Membership.\n\nBenefits include unlimited second-guessing, extended return periods and absolutely no guarantee of prize money."],["🛋️ Art: The Accidental Overachiever","Indianapolis and Las Vegas were on bye.\n\nPerfect conditions for an owner pursuing the Bottom prize.\n\nThen Cleveland ruined everything.\n\nShedeur Sanders threw for two touchdowns and rushed for another 75 yards against Cincinnati.\n\nArt had two-thirds of his roster doing absolutely nothing and STILL managed to earn a point.\n\nThat's like calling in sick to work and accidentally getting promoted.\n\nArt will be conducting performance reviews with Cleveland immediately."],["🚽 THE TOILET BOWL: John: The North Pole of the Standings","Miami lost. Washington lost. New Orleans lost.\n\nA beautiful, flawless, championship-caliber zero.\n\nMiami entered its game with sportsbooks setting its expected scoring total at just 9.5 points.\n\nThe Dolphins scored ten.\n\nCongratulations to Miami for exceeding expectations by half a point while losing by 31.\n\nMeanwhile, New Orleans managed to fumble a snap by hitting its own receiver, Chris Olave, with the football.\n\nJohn's teams are no longer waiting for opponents to beat them.\n\nThey're handling everything internally.\n\nThat's efficiency."],["Bernardo: A Formal Complaint Against Arizona","Arizona was given roughly a 5% chance of winning at one point against Philadelphia.\n\nNinety-five percent of the possibilities were acceptable to the Commissioner.\n\nNaturally, Arizona selected the other five percent.\n\nA 91-yard touchdown and late interceptions helped the Cardinals pull off a 39–38 victory.\n\nBernardo would like to remind Arizona that excellence is not always the expectation.\n\nMeanwhile, the Chargers fell to 1–11 and were eliminated from playoff contention.\n\nFinally, a team that understands the assignment.\n\nThe Commissioner is considering giving the Chargers a Sparc Coin."],["Ken: Tennessee, We Have a Problem","Philadelphia lost. The Jets took the week off.\n\nEverything was going beautifully.\n\nThen Tennessee rookie Carnell Tate turned a short pass into an 83-yard touchdown on the Titans' first offensive play.\n\nHe finished with 187 receiving yards.\n\nKen spent money acquiring teams that were supposed to be bad.\n\nNow they're developing young talent without his permission.\n\nKen has filed a complaint with the Winners League Department of Unwanted Excellence.\n\nBernardo is currently ahead of him in the queue.\n\nEstimated wait time: Five weeks."],["🛒 THE WINNERS LEAGUE CLEARANCE AISLE","**Carolina Panthers**\n\nJustin Jefferson recorded 219 receiving yards against Carolina.\n\nThe Panthers' secondary will be featured in an upcoming episode of Unsolved Mysteries.\n\nLast known whereabouts: Somewhere behind Justin Jefferson.\n\n**Seattle Seahawks**\n\nStill available for adoption.\n\nPreviously owned by Rico.\n\nNo known mechanical defects, although the previous owner traded them in for a Pittsburgh model.\n\nBoth teams are available for $10.\n\nAll sales are final. Emotional support is not included."],["🎄 THE WINNERS LEAGUE CHRISTMAS GIFT GUIDE","**For Rico:** A money counter.\n\n**For Rod:** Binoculars to locate Rico.\n\n**For Andy:** A trophy polish kit.\n\n**For David:** Waterproof football gloves.\n\n**For Anthony:** An abacus for New England.\n\n**For Rob:** A label maker to identify his current teams.\n\n**For Art:** A do-not-disturb sign.\n\n**For Ken:** A customer service hotline.\n\n**For Bernardo:** An Arizona Cardinals stress ball.\n\n**For John:** Absolutely nothing. It's exactly what he wants."],["💰 THE CHRISTMAS BONUS","Total prize pool: **$250**\n\nFirst place: **$125**\n\nLast place: **$125**\n\nSecond through ninth place: A valuable lesson in financial responsibility."]];
const weekThirteenAwards = [["Internal Revenue Service Award","Rico"],["One-Man Retirement Plan","Rod"],["Grandpa's Still Got It","Andy"],["Slippery When Wet Award","David"],["Counting Is Hard Award","Anthony"],["Costco Executive Membership","Rob"],["Accidental Employee of the Month","Art"],["Unauthorized Excellence Award","Ken"],["Human Resources Investigation","Bernardo"],["Distinguished Service in Failure","John"]];
function WeekThirteenNewsletter() {
 return (
  <section className="card newsletterCard">
   <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 13</div>
   <h2>All I Want for Christmas Is a Refund</h2>
   <p className="newsletterDeck">The Christmas gift guide, special awards and the Toilet Bowl.</p>
   <details className="newsletterIssue">
    <summary>Read the Week 13 newsletter <span>↓</span></summary>
    <div className="newsletterBody">
     <header className="newsletterLead"><span>TOP OR BOTTOM • WEEK 13</span><h3>All I Want for Christmas Is a Refund</h3></header>
     <NewsletterParagraphs text={"Welcome to December, gentlemen!\n\nSanta has officially requested access to the Winners League standings. Unfortunately, he's confused about which owners belong on the naughty list because four of them have been deliberately asking for terrible football teams.\n\nMeanwhile, eight owners are on pace to receive the same Christmas present:\n\nA receipt for their entry fee."} />
     {weekThirteenSections.map(([title,text],i) => <article key={title}>{i===11 && <><h3>🏅 WEEK 13 SPECIAL AWARDS</h3><table style={{width:'100%'}}><thead><tr><th>Award</th><th>Recipient</th></tr></thead><tbody>{weekThirteenAwards.map(([award,owner])=><tr key={award}><td>{award}</td><td>{owner}</td></tr>)}</tbody></table></>}<h3>{title}</h3><NewsletterParagraphs text={text} /></article>)}
     <footer className="newsletterSignoff"><h3>🎙️ COMMISSIONER'S CLOSING REMARKS</h3><NewsletterParagraphs text={"With five weeks remaining, please remember that the Winners League is about friendship, camaraderie, sportsmanship and supporting one another.\n\nUntil someone threatens your $125.\n\nThen it's about hoping their quarterback throws an interception, their kicker misses a field goal, and their offensive coordinator gets distracted by the stadium's Christmas decorations.\n\nGood luck in Week 14.\n\nUnless you're competing against me for last place.\n\nIn that case, I hope your teams discover their full potential, establish a winning culture and finish the season undefeated.\n\n**Your Commissioner**\n\n*The only Commissioner in fantasy football who would put his own teams on a Performance Improvement Plan for winning.*"} /></footer>
    </div>
   </details>
   <details style={{marginTop:32}}><summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 12</summary><WeekTwelveNewsletter /></details>
  </section>
 );
}

function WeekTwelveNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 12</div>
      <h2>The Turkey Is Gone, but the Turkeys Remain</h2>
      <p className="newsletterDeck">Thanksgiving leftovers, questionable investments, and the Toilet Bowl.</p>
      <details className="newsletterIssue">
        <summary>Read the Week 12 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM • WEEK 12</span><h3>The Turkey Is Gone, but the Turkeys Remain</h3></header>
          <NewsletterParagraphs text={"Happy belated Thanksgiving, gentlemen!\n\nHopefully, everyone enjoyed spending time with their families, eating delicious food, and explaining to confused relatives why they're rooting for their NFL teams to lose.\n\nTwelve weeks into the season, we've discovered three types of Winners League owners: those trying to win $125, those trying to lose their way to $125, and those who apparently paid an entry fee to receive this newsletter.\n\nWe appreciate that third group's continued financial support."} />
          {weekTwelveSections.map(([title,text]) => <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>)}
          <article><h3>The money</h3><NewsletterParagraphs text={"**$250 total pot. $125 for first place. $125 for last place.**"} /></article>
          <footer className="newsletterSignoff"><NewsletterParagraphs text={"As we enter December, remember that Christmas is the season of giving. Some of you have been giving away wins all season. Others have been giving away money through transactions.\n\nSecond through ninth place will receive an exclusive, complimentary prize: **the opportunity to try again next year.**\n\nGood luck in Week 13. Or bad luck, depending on your objective.\n\n**Your Commissioner**\n\nRunning a league where winning is rewarded, losing is rewarded, and being average is a charitable contribution."} /></footer>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 11</summary>
        <WeekElevenNewsletter />
      </details>
    </section>
  );
}

function WeekElevenNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 11</div>
      <h2>Ken Gets Evicted. Rob Discovers All Sales Are Final.</h2>
      <p className="newsletterDeck">John gets the basement back, the new rosters get their first report cards, and Thanksgiving comes with trade paperwork.</p>
      <details className="newsletterIssue">
        <summary>Read the Week 11 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM • WEEK 11</span><h3>Ken Gets Evicted. Rob Discovers All Sales Are Final.</h3></header>
          <NewsletterParagraphs text={"Thanksgiving is almost here, and our league has plenty to be thankful for.\n\nAndy is thankful for Rob. Rod is thankful for Rob. John is thankful Ken’s teams have suddenly developed ambition.\n\nRob would like everyone to stop saying grace and explain what happened to his roster.\n\nThe pot is **$250**. That’s $125 for the Top, $125 for the Bottom, and eight people explaining that they were mostly playing for fun anyway."} />
          <section className="newsletterStandings" aria-label="Week 11 standings">
            <h3>The standings</h3>
            {weekElevenStandings.map(([owner,week,total]) => <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
              <span><strong>{owner}</strong><small>Week 11: +{week} points</small></span><strong>{total} pts</strong>
            </div>)}
            <small className="newsletterFootnote">Equal totals are grouped without applying tiebreakers. This week’s points reflect the new rosters.</small>
          </section>
          {weekElevenSections.map(([title,text]) => <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>)}
          <article><h3>Thanksgiving assignments</h3><ul>{weekElevenAssignments.map(([owner,text]) => <li key={owner}><strong>{owner}:</strong> {text}</li>)}</ul></article>
          <footer className="newsletterSignoff"><NewsletterParagraphs text={"Happy Thanksgiving, everyone.\n\nPlease remember: if somebody offers you Baltimore at the dinner table, pass it to the left."} /></footer>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 10 — Ken Finally Hits Bottom. John Would Like His Deposit Back.</summary>
        <WeekTenNewsletter />
      </details>
    </section>
  );
}

function WeekTenNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 10</div>
      <h2>Ken Finally Hits Bottom. John Would Like His Deposit Back.</h2>
      <p className="newsletterDeck">Ken gets the basement, the Chargers finally win, and Rob trades away the team that just earned his only point.</p>
      <details className="newsletterIssue">
        <summary>Read the Week 10 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM • WEEK 10</span><h3>Ken Finally Hits Bottom. John Would Like His Deposit Back.</h3></header>
          <NewsletterParagraphs text={"Last week, Ken showed up at John’s basement with a key. This week, Washington beat the Giants 24–21, and suddenly John was upstairs holding a box of his stuff.\n\n**Ken is officially in last place.** He spent $10, picked up the Eagles, and got exactly where he wanted to go. Meanwhile, Bernardo spent Monday night begging an 0–8 team to keep doing the one thing it had mastered. Naturally, the Chargers won.\n\nThe pot is still **$240**. Here’s what ten adults are willing to put themselves through for a shot at half of it."} />
          <section className="newsletterStandings" aria-label="Week 10 standings">
            <h3>The standings</h3>
            {weekTenStandings.map(([owner,week,total]) => <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
              <span><strong>{owner}</strong><small>Week 10: +{week} points</small></span><strong>{total} pts</strong>
            </div>)}
            <small className="newsletterFootnote">Rob and Art are level on points; no tiebreaker is applied here.</small>
          </section>
          <article><h3>Ken wins last place on his day off</h3><NewsletterParagraphs text={"The Jets lost 31–12. Tennessee lost 40–23. Philadelphia had a bye. Apparently the Eagles saw who else was working Sunday and figured two guys could cover the shift.\n\nSince Ken paid $10 to drop Pittsburgh and add Philadelphia, his active teams have gone **0–10**. That’s **one dollar per loss**. Somewhere, Andy is staring at his own $10 receipt wondering why nobody explained there were two different plans.\n\nThe best part? Ken didn’t even have to sweat Sunday. Washington handed John a point on Thursday. By the time Ken’s teams took the field, all he needed them to do was be themselves."} /></article>
          <article><h3>John loses the basement by winning the wrong game</h3><NewsletterParagraphs text={"Miami lost by two. New Orleans lost by three. Two beautifully executed pieces of terrible football, wasted because Washington beat the Giants by three.\n\nFor the second straight week, exactly one of John’s teams won. Last week it was the Saints. This week it was the Commanders. At **7.5**, he’s half a point above Ken.\n\nSomewhere in John’s group chat there’s a message that says, “Great effort, guys,” followed immediately by, “Sorry, that was for Miami and New Orleans only.”"} /></article>
          <article><h3>Bernardo: Of all the Mondays to discover self-respect</h3><NewsletterParagraphs text={"Atlanta lost by 22. Arizona lost by 28. Bernardo went into Monday night needing one more loss, and his closer was **the last winless team in the NFL**. You could hardly ask for better personnel.\n\nThen the Chargers beat Baltimore **23–20**. With just over two minutes left, a Chargers defender stripped the ball from Zay Flowers. Eight games without a win, and NOW somebody has to make a play?\n\nThe Chargers celebrated their first victory. Bernardo opened the standings, saw **9**, and briefly considered whether the commissioner had the authority to decline a turnover."} /></article>
          <article><h3>Art: Two wins and an urgent request to sit with the losers</h3><NewsletterParagraphs text={"Art’s Browns beat Rob’s Texans. His Colts beat John’s Dolphins. Only the Raiders understood what this meeting was about.\n\nThat second game deserves recognition: **Art and John both wanted their own team to lose.** Indianapolis won 24–22, leaving Art disappointed in the Colts and John extremely proud of the Dolphins. Imagine trying to explain that couch to a guest.\n\nArt is now tied with Rob at **13**, six points above Ken. He’s still going for the Bottom. He may want to stop taking the stairs up."} /></article>
          <article><h3>Rob’s trade desk is open. Apparently everything must go.</h3>
          <NewsletterParagraphs text={"Rob got **one** point this week. Detroit earned it by beating New England **35–10** in Munich. The Lions flew to Germany, won by 25, flew home, and found out Andy had their parking space.\n\nHere’s the handoff, **effective Tuesday, November 17**:"} />
          <table style={{width:'100%',textAlign:'left'}}><thead><tr><th>Trade partner</th><th>Rob sends</th><th>Rob receives</th></tr></thead><tbody><tr><td>Rod</td><td>Houston Texans</td><td>New York Giants</td></tr><tr><td>Andy</td><td>Detroit Lions</td><td>Baltimore Ravens</td></tr></tbody></table>
          <NewsletterParagraphs text={"For the record, Detroit’s Week 10 point stays with Rob. Houston and the Giants both lost, so Rod and Rob exchanged two teams that had already agreed on the paperwork. Baltimore’s loss stays with Andy, who went **0–4 with the Ravens** after paying $10 to acquire them.\n\nRob now gets a team that just lost to an 0–8 opponent. Ken, who has spent a month perfecting this business, might want to check whether Rob signed a noncompete."} /></article>
          <article><h3>Meanwhile, upstairs: David has quietly become Rod’s problem</h3><NewsletterParagraphs text={"**Rico** got wins from Buffalo and Seattle while Chicago had a bye. He leads with **21**. Last week Rod went 3–0 and couldn’t catch him. This week one of Rico’s teams didn’t even get dressed and his lead grew. If you’re Rod, you mute the group chat for the afternoon.\n\n**Rod** got his point from the Rams, lost with the Giants, and had Denver on bye. At **18.5**, he’s still second. The more pressing issue is that a man carrying two $10 receipts is standing half a point behind him.\n\n**David** went **3–0**. Minnesota scored 30, Jacksonville scored 40, and Cincinnati scored 38. That’s **108 NFL points** from three teams. Two of those teams were available for ten bucks apiece. David has reached **18**, taken sole possession of third, and earned the right to say “Actually, if you look at my transactions…” until someone takes his phone away.\n\n**Anthony** got a win from Kansas City. His Cowboys scored **40** and lost. **Andy’s** 49ers scored **46** and won. Same game, two owners: Anthony spent Sunday explaining why 40 wasn’t enough; Andy spent Monday watching Baltimore and wondering if he could spare them six. Anthony finishes at **16**, Andy at **15**."} /></article>
          <article><h3>The empty-chair report</h3><NewsletterParagraphs text={"Available **Carolina (4–5)** beat New Orleans 20–17. Available **Pittsburgh (6–3)** lost to Cincinnati 38–18. Even the unowned teams split the difference: one for the people trying to win, one for the people who have been carefully studying Ken."} /></article>
          <footer className="newsletterSignoff"><NewsletterParagraphs text={"**Commissioner’s ruling of the week:** Ken gets the basement. John gets first dibs if it opens up. Bernardo is two points away and has asked to be notified.\n\nArt is at the right address. He’s just on the thirteenth floor."} /></footer>
          <p className="newsletterFootnote">Results: <a href="https://www.nfl.com/schedules/2026/by-week/week-10">Week 10 scoreboard</a> · <a href="https://www.reuters.com/sports/nfl/chargers-hold-ravens-16-rushing-yards-earn-first-win-season--flm-2026-11-17/">Monday final</a></p>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 9 — Four Men. One Basement. Absolutely No Standards.</summary>
        <WeekNineNewsletter />
      </details>
    </section>
  );
}

function WeekNineNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 9</div>
      <h2>Four Men. One Basement. Absolutely No Standards.</h2>
      <p className="newsletterDeck">Rico and Rod sweep upstairs while John, Ken, Bernardo, and Art fight over the basement.</p>
      <blockquote>“John still has the basement. Ken has a key.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 9 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM — WEEK 9</span><h3>Four Men. One Basement. Absolutely No Standards.</h3></header>
          <NewsletterParagraphs text={"Some leagues celebrate excellence.\n\nOur league also pays someone for assembling a football disaster and maintaining it through January.\n\nAfter nine weeks, Rico and Rod are battling upstairs while John, Ken, Bernardo, and Art are fighting over a basement apartment with no windows.\n\nThe pot remains **$240**. The dignity fund has been exhausted."} />
          <section className="newsletterStandings" aria-label="Week 9 standings">
            <h3>The standings</h3>
            {weekNineStandings.map(([owner,week,total]) => <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
              <span><strong>{owner}</strong><small>Week 9: +{week} points</small></span><strong>{total} pts</strong>
            </div>)}
            <small className="newsletterFootnote">Equal totals are shown together without applying tiebreakers.</small>
          </section>
          {weekNineSections.map(([title,text]) => <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>)}
          <article><h3>The available-team department</h3><NewsletterParagraphs text={"**Carolina:** Lost **26–21** to Denver.\n\n**Pittsburgh:** Bye.\n\nNeither earned a point this week.\n\nCarolina submitted a full application to the Bottom race. Pittsburgh declined to attend the interview."} /></article>
          <article><h3>Week 9 awards</h3><ul>{weekNineAwards.map(([award,text]) => <li key={award}><strong>{award}:</strong> {text}</li>)}</ul></article>
          <footer className="newsletterSignoff"><NewsletterParagraphs text={"The Top race has two owners running toward the money.\n\nThe Bottom race has four owners backing toward it while blaming the transmission.\n\nJohn still has the basement.\n\nKen has a key.\n\nBernardo knows the landlord.\n\nArt just asked whether utilities are included."} /></footer>
          <p className="newsletterFootnote">Results: <a href="https://thesundayboard.com/nfl/2026/week-9" target="_blank" rel="noreferrer">Week 9 scoreboard</a> · <a href="https://www.pff.com/news/nfl-week-9-recap-buffalo-bills-23-minnesota-vikings-6" target="_blank" rel="noreferrer">Monday final</a> · <a href="https://www.clevelandbrowns.com/news/saints-23-browns-22-final-score-stats-game-recap" target="_blank" rel="noreferrer">Saints–Browns</a></p>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 8 — Ken’s Losing Streak Now Comes With Proof of Purchase</summary>
        <WeekEightNewsletter />
      </details>
    </section>
  );
}

function WeekEightNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 8</div>
      <h2>Ken’s Losing Streak Now Comes With Proof of Purchase</h2>
      <p className="newsletterDeck">Rico cheers for himself, Tampa wins on airplane mode, and Ken gets six losses for ten dollars.</p>
      <blockquote>“The tank has passed inspection.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 8 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM — WEEK 8</span><h3>Ken’s Losing Streak Now Comes With Proof of Purchase</h3></header>
          <NewsletterParagraphs text={"Eight weeks in, Rico is collecting wins, Ken is collecting losses, and Bernardo lost to a team that completed exactly as many NFL passes as everyone reading this newsletter.\n\nThe pot is **$240**. Somehow, both the best and worst management in this league remain eligible for compensation."} />
          <section className="newsletterStandings" aria-label="Week 8 standings">
            <h3>The standings</h3>
            {weekEightStandings.map(([owner,week,total]) => <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
              <span><strong>{owner}</strong><small>Week 8: +{week} points</small></span><strong>{total} pts</strong>
            </div>)}
            <small className="newsletterFootnote">Equal totals are shown together; this table doesn’t apply tiebreakers.</small>
          </section>
          {weekEightSections.map(([title,text]) => <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>)}
          <article><h3>The available-team department</h3><NewsletterParagraphs text={"**Carolina and Pittsburgh** remain available.\n\nPittsburgh won. Carolina lost.\n\nWhatever direction you’re trying to go, there’s something on the shelf. Ken has already demonstrated the importance of reading the label."} /></article>
          <article><h3>Week 8 awards</h3><ul>{weekEightAwards.map(([award,text]) => <li key={award}><strong>{award}:</strong> {text}</li>)}</ul></article>
          <footer className="newsletterSignoff"><NewsletterParagraphs text={"Rico leads the penthouse. John still holds the basement.\n\nKen is arriving with a moving truck."} /></footer>
          <p className="newsletterFootnote">Results: <a href="https://boxscore.email/nfl/2026-11-02?paper=1" target="_blank" rel="noreferrer">Week 8 scoreboard</a> · <a href="https://www.fieldgulls.com/seattle-seahawks-scores-results/178844/seahawks-bears-score-nfl-results-seahawks-blown-out-mike-macdonald-ben-johnson" target="_blank" rel="noreferrer">Monday final</a> · <a href="https://www.buccaneers.com/news/bucs-win-atlanta-falcons-week-8-2026-score-16-0" target="_blank" rel="noreferrer">Buccaneers–Falcons</a></p>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 7 — Ken Paid for Failure. Delivery Was Immediate.</summary>
        <WeekSevenNewsletter />
      </details>
    </section>
  );
}

function WeekSevenNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 7</div>
      <h2>Ken Paid for Failure. Delivery Was Immediate.</h2>
      <p className="newsletterDeck">Ken gets exactly what he ordered, Rod sweeps, and Andy would prefer we stop asking about the receipt.</p>
      <blockquote>“Same disappointment. New helmet.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 7 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM — WEEK 7</span><h3>Ken Paid for Failure. Delivery Was Immediate.</h3></header>
          <NewsletterParagraphs text={"This week, David spent money trying to win. Ken spent money trying to lose. Andy spent money and would prefer we stop asking what it was for.\n\nFour paid moves brought the pot to **$240**.\n\nThat’s $120 for the Top, $120 for the Bottom, and a complimentary learning experience for everyone in between."} />
          {weekSevenSections.map(([title,text]) => <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>)}
          <section className="newsletterStandings" aria-label="Week 7 standings">
            <h3>📊 The standings: Where your $20 currently lives</h3>
            {weekSevenStandings.map(([owner,week,total]) => <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
              <span><strong>{owner}</strong><small>Week 7: +{week} points</small></span><strong>{total} pts</strong>
            </div>)}
            <small className="newsletterFootnote">Totals carry forward Week 6 and account for all four paid add/drops. Earlier points remain with their original owners. Equal totals are grouped without applying tiebreakers.</small>
          </section>
          <article><h3>🪑 Nobody Wanted Us: New tenants, same chair.</h3><NewsletterParagraphs text={"Minnesota and Jacksonville have been adopted by David.\n\nThe available teams are now **Carolina and Pittsburgh**.\n\nCarolina lost. Pittsburgh won.\n\nThe empty chair scored **one point**—more than Andy and Ken combined.\n\nKen is delighted.\n\nAndy would like the chair to stop making eye contact."} /></article>
          <article><h3>🏆 Week 7 awards</h3><ul>{weekSevenAwards.map(([award,text]) => <li key={award}><strong>{award}:</strong> {text}</li>)}</ul></article>
          <footer className="newsletterSignoff"><NewsletterParagraphs text={"Rico leads the Top race. John leads the Bottom race.\n\nRod is coming fast.\n\nKen is going backward on purpose.\n\nAnd Andy would appreciate it if we stopped putting “on purpose” in italics when discussing his week."} /></footer>
          <p className="newsletterFootnote">Results: <a href="https://www.si.com/nfl/schedule?sr=1924513" target="_blank" rel="noreferrer">Week 7 scoreboard</a> · <a href="https://www.bengals.com/news/bengals-ravens-recap-postgame-notes-quotes-stats-week-7-2026" target="_blank" rel="noreferrer">Bengals–Ravens</a> · <a href="https://www.foxsports.com/nfl/week-7-dallas-cowboys-vs-philadelphia-eagles-oct-26-2026-game-boxscore-11249" target="_blank" rel="noreferrer">Monday final</a></p>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 6 — The Trade Has Entered the Find Out Phase</summary>
        <WeekSixNewsletter />
      </details>
    </section>
  );
}

const weekSixSections = [["🤝 ANDY: THE TRADE HAS NOW BECOME EVIDENCE","Green Bay won. San Francisco won. And Carolina—the team Bernardo traded away—beat Philadelphia.\n\n**3–0. Eleven points. One point behind Rico.**\n\nLast week, we said Andy deleted the listing and blocked the buyer.\n\nThis week, he’s driving past Bernardo’s house in the car he got in the trade. Windows down. Runs beautifully. Turns out it just needed a different owner.\n\nThe Panthers delivered their first post-trade point while the Chargers delivered another loss.\n\nAndy, please stop sending the commissioner photos of how happy Carolina looks at your house."],["⚖️ BERNARDO: THIS NEWSLETTER WILL NOW BE ENTERING EXECUTIVE SESSION","Arizona won. Atlanta lost. The Chargers lost.\n\n**One point. Six total. Several questions from the league’s audit department.**\n\nI traded away Carolina. Carolina won.\n\nI acquired the Chargers. They are 0–6.\n\nAs commissioner, I have reviewed the transaction and determined that the person responsible should no longer be allowed to make important decisions unsupervised.\n\nUnfortunately, that person also has the website password.\n\nArizona saved my weekend by beating the Rams with **six field goals**. No touchdowns. Just six separate visits from the guy who actually did his job.\n\nMy entire point this week was assembled in installments."],["👑 RICO: THE PODCAST HAS FOUND A SPONSOR. IT’S RICO.","Buffalo and Chicago won. Seattle lost.\n\n**Twelve points. Still first. Still a lot to listen to.**\n\nThe Bills beat Art’s Raiders and the Bears beat Bernardo’s Falcons. Rico collected two points directly from people who now have to read about it.\n\nHe’s one week away from adding “Founder & CEO” to his team name.\n\nThe parked-car podcast has expanded to video. Nobody asked for video. Now we can see the sunglasses on the back of his head while he explains discipline.\n\nAndy and Anthony are only one point behind.\n\nPlease. One of you. We cannot let this become a masterclass."],["🗡️ ANTHONY: TWO CONTENDERS AND A COWBOYS SUBSCRIPTION","Kansas City won. New England won. Dallas lost.\n\n**Two points. Eleven total.**\n\nAnthony is right behind Rico, with the Chiefs and Patriots doing the heavy lifting while Dallas stands nearby asking if anybody got a picture.\n\nThe Cowboys lost to Andy’s Packers, which means they hurt Anthony and helped his direct competition in the same evening.\n\nThat isn’t underperforming. That’s working for the other company.\n\n“Quest for Shiva” continues. Dallas has been assigned a side quest: find the end zone before everyone goes to bed."],["😤 DAVID: YOUR CASE HAS BEEN CLOSED WITHOUT RESOLUTION","Baltimore lost to Cleveland. Philadelphia lost to Carolina. Cincinnati had a bye.\n\n**Zero points. Still nine.**\n\nDavid drafted the Ravens, Bengals and Eagles expecting premium football.\n\nThis week he got a receipt, a tracking number, and “delivery attempted.”\n\nThe Browns beat one of his teams. A team the commissioner gave away beat the other.\n\nThat is a very specific level of disrespect.\n\nCincinnati was the best part of his weekend by not participating. David may request that the other two try that approach."],["🚂 ROD: REPLACEMENT BUS SERVICE IS NOW IN EFFECT","Denver won. The Rams lost. The Giants lost.\n\n**One point. Nine and a half total.**\n\nDenver beat Rico’s Seahawks, a valuable public service immediately undermined by the rest of Rod’s roster.\n\nThe Rams lost to six Arizona field goals. They kept the Cardinals out of the end zone and still lost.\n\nImagine changing all the locks and getting robbed through the mail slot.\n\nThe Giants then lost to John’s Saints.\n\nRod’s train is still moving. Unfortunately, two of the cars are being used as storage."],["🚽 ART: THE BROWNS ARE NOW THE RESPONSIBLE ADULT","Cleveland won. Indianapolis lost. Las Vegas lost.\n\n**One point. Nine total.**\n\nThe Browns beat David’s Ravens, leaving Art tied with David.\n\nDavid drafted like a man who reads analysis. Art drafted like a man who lost a bet at a gas station.\n\nSame score.\n\nThe Colts and Raiders contributed nothing, leaving Cleveland to hold the family together.\n\nWhen the Browns are the stable part of your life, the group chat is legally allowed to stage an intervention."],["🦵 KEN: EVEN TENNESSEE HAS CLOCKED IN","Pittsburgh won. Tennessee won. The Jets lost.\n\n**Two points. Seven total.**\n\nThe Titans finally won a game. Somewhere, Ken received a notification he assumed was a software error.\n\nFour points in two weeks have moved him away from the Bottom race and toward the expensive neighborhood known as “respectable but unpaid.”\n\nThe Jets are doing what they can to prevent that.\n\n“Kick Names, Take Ass” finally has some momentum. Please keep the receipt in case it stops working."],["🌍 ROB: LOSING LOCALLY WASN’T ENOUGH","Houston won in London. Tampa Bay lost in overtime. Detroit had a bye.\n\n**One point. Six total.**\n\nAfter last week’s disastrous three-win performance, Rob has reduced productivity.\n\nUnfortunately, Houston traveled across an ocean to beat Jacksonville and hand him another point.\n\nRob is now being inconvenienced internationally.\n\nDetroit took the week off, which is the closest thing his roster has offered to an apology.\n\nHe’s tied with Bernardo at six. One of them got there through an unfortunate winning streak. The other is the commissioner.\n\nThe league remains deeply committed to embarrassing its management."],["🪦 JOHN: THE SAINTS HAVE RECEIVED A VERBAL WARNING","New Orleans won. Washington lost. Miami had a bye.\n\n**One point. Three and a half total. Still alone at the Bottom.**\n\nJohn had a good thing going until the Saints beat the Giants.\n\nAn unexpected win is tough, but he handled it professionally: checked the standings, confirmed he was still last, and returned to doing absolutely nothing.\n\nWashington lost to Andy’s 49ers on Monday, helping Andy chase the Top while protecting John’s position at the Bottom.\n\nThat’s teamwork. Two owners getting what they want while eight others refresh a website.\n\nMiami took the week off and produced the same number of league points as usual. Excellent consistency."],["🪑 NOBODY WANTED US REPORT","Jacksonville lost to Houston. Minnesota had a bye.\n\n**Zero points for the empty chair this week.**\n\nFinally. The furniture has been humbled.\n\nIt still matched David."]];
const weekSixStandings = [["Rico",2,12],["Andy",3,11],["Anthony",2,11],["Rod",1,9.5],["Art",1,9],["David",0,9],["Ken",2,7],["Bernardo",1,6],["Rob",1,6],["John",1,3.5]];
const weekSixAwards = [["Best Trade Follow-Up","Andy. Carolina works perfectly. Must have been the previous owner."],["Most Thorough Self-Investigation","Bernardo. Found himself responsible. Gave himself a warning."],["Best Performance While Absent","Cincinnati. David’s only team that didn’t lose."],["Most Creative Payment Plan","Arizona. One win, six installments."],["Employee Retention Problem","John. The Saints are showing ambition again."],["Please Mute Your Microphone","Rico. This award is becoming permanent."]];
function WeekSixNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 6</div>
      <h2>The Trade Has Entered the Find Out Phase</h2>
      <p className="newsletterDeck">Andy sweeps with Bernardo’s old team, David earns nothing, and Rico remains dangerously close to launching a masterclass.</p>
      <blockquote>“Carolina works perfectly. Must have been the previous owner.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 6 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM — WEEK 6</span><h3>The Trade Has Entered the Find Out Phase</h3></header>
          <NewsletterParagraphs text={"Six weeks in, the league has developed two clear strategies: win enough to get paid, or lose enough to get paid.\n\nThe third strategy is trading with Andy. Early results suggest that one mostly pays Andy.\n\nRico still leads. John still owns the basement. And David spent an entire weekend watching football for the same return he would have gotten from staring at a microwave."} />
          {weekSixSections.map(([title, text]) => (
            <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>
          ))}
          <section className="newsletterStandings" aria-label="Week 6 standings">
            <h3>The standings: Find your donation</h3>
            {weekSixStandings.map(([owner, week, total]) => (
              <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
                <span><strong>{owner}</strong><small>Week 6: +{week} points</small></span><strong>{total} pts</strong>
              </div>
            ))}
            <small className="newsletterFootnote">Equal totals are grouped without applying tiebreakers. Totals carry forward Week 5 using the recorded rosters and Andy–Bernardo trade. Points earned before the trade remain with their original owners.</small>
          </section>
          <article><h3>Week 6 awards</h3><ul>{weekSixAwards.map(([award, text]) => <li key={award}><strong>{award}:</strong> {text}</li>)}</ul></article>
          <p className="newsletterFootnote">Results: <a href="https://www.reuters.com/sports/nfl-roundup-browns-edge-ravens-grab-share-afc-north-lead--flm-2026-10-18/" target="_blank" rel="noreferrer">Sunday recap</a> · <a href="https://www.reuters.com/sports/nfl/49ers-stave-off-commanders-comeback-bid-remain-unbeaten--flm-2026-10-20/" target="_blank" rel="noreferrer">Monday final</a> · <a href="https://www.espn.com.au/nfl/matchup?gameId=401872995" target="_blank" rel="noreferrer">Thursday final</a></p><footer className="newsletterSignoff">
            <p>Six weeks down. Rico has the lead. Andy has momentum. Anthony has a chance. John has the basement.</p>
            <p><strong>And Bernardo has a trade receipt he would appreciate everyone stop bringing up.</strong></p>
          </footer>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 5 — Rob, This Could Have Been an Email to Your Therapist.</summary>
        <WeekFiveNewsletter />
      </details>
    </section>
  );
}

const weekFiveSections = [["Rob: Three wins. Please respect his privacy.","Detroit won. Houston won. Tampa Bay won.\n\n**A clean 3–0.** In most leagues, congratulations. In this league, somebody needs to check on him.\n\nRob entered the week with two points and a promising career in last place. He now has five points and absolutely no explanation for his behavior.\n\nThree teams suddenly winning at once is suspicious. Did he threaten to sell them? Did they find out about the payout?\n\nJohn watched Rob climb out of the basement, quietly locked the door behind him, and started measuring for a pool table."],["Bernardo and Andy: Facebook Marketplace has entered the league.","Andy sent Bernardo the Chargers. Bernardo sent Andy Carolina.\n\nThe Chargers immediately lost again. Carolina had a bye.\n\nAndy essentially traded a car with five warning lights for an empty parking space—and won the deal.\n\nBernardo’s first weekend after the trade:\n\nArizona: Lost.\n\nAtlanta: Lost.\n\nChargers: Lost.\n\nAndy’s return policy: Unavailable.\n\nThe Chargers are now 0–5. At this point, they’re less of an NFL team and more of a recurring charge Bernardo forgot to cancel.\n\nAndy picked up two wins from Green Bay and San Francisco while Carolina stayed home.\n\nHe didn’t just win the trade. He’s already deleted the listing and blocked the buyer."],["Rico: First place has become a personality.","Chicago lost. Seattle lost. Both to Andy’s teams.\n\nFor a while, Andy wasn’t managing his own roster. He was conducting a wellness check on Rico’s ego.\n\nThen Buffalo beat the Rams in overtime, leaving Rico alone in first with **10 points**.\n\nExpect the parked-car podcast to return this week with a 48-minute episode titled **“They Said I Couldn’t Do It.”**\n\nNobody said that, Rico. We said your microphone was connected to the car and we could hear your turn signal."],["Art: A beautiful return to terrible football.","Browns lost. Colts lost. Raiders lost.\n\n**0–3.** Finally, some consistency with the brand.\n\nAfter accidentally collecting eight points, Art has remembered that losing is also an option. Unfortunately, John has been doing the homework all semester, and Art is asking if there’s extra credit.\n\nNaming your team “Takin Da Browns to Da Super Bowl” was always ambitious. At this point, we’d settle for taking them across midfield."],["John: Football is Life. Life appears to be going through something.","Miami lost. New Orleans lost. Washington tied.\n\nJohn earned half a point, which feels less like a result and more like something the league left on his nightstand out of pity.\n\nHe sits alone at the bottom with **2.5 points**.\n\nWe’ve spent weeks making fun of him, but he’s currently in position to get paid. The rest of us are doing research, negotiating trades, watching injury reports, and losing money.\n\nJohn’s entire strategy is apparently: **“Have you considered owning worse teams?”**\n\nHard to argue with the presentation."],["Rod: The little engine that tied.","Denver won. The Rams lost. The Giants tied Washington.\n\nRod adds **1.5 points**, bringing him to **8.5**.\n\nEven his standings total sounds like a train announcement: “We are currently between stations. We apologize for the inconvenience.”\n\nThe Giants and Commanders played an entire football game and decided to split one win. Two professional teams doing the sports equivalent of sharing an entrée because neither one is that hungry."],["David: Quietly close enough to become annoying.","Baltimore and Cincinnati won. Philadelphia lost.\n\nDavid reaches **nine points**, just one behind Rico.\n\nThis is ideal positioning: let Rico do all the talking, then steal first place and act like it was obvious the whole time.\n\nThe Eagles losing to an unowned Jacksonville team was especially thoughtful. Nothing builds confidence in your draft like losing to something nobody wanted."],["Anthony: One win and a scheduled break from responsibility.","New England won. Dallas lost. Kansas City had a bye.\n\nAnthony reaches **nine points**.\n\nThe Chiefs took the week off, and somehow the Cowboys still looked less prepared.\n\n“Quest for Shiva” remains firmly in contention, although owning Dallas means every quest includes a side mission called **“Explain Why This Year Is Different.”**"],["Ken: Please stop near the exit.","The Jets and Steelers won. Tennessee lost.\n\nKen moves to **five points**, tied with Bernardo and Rob.\n\nSame total. Very different experiences.\n\nKen is pleased to be moving up. Bernardo is pleased to be moving down. Rob is standing between them wondering whether he’s supposed to celebrate or file a complaint.\n\nTennessee deserves credit for keeping Ken grounded. Every roster needs one team willing to look ambition in the eye and say, “Absolutely not.”"]];
const weekFiveStandings = [["Rico",1,10],["David",2,9],["Anthony",1,9],["Rod",1.5,8.5],["Art",0,8],["Andy",2,8],["Bernardo",0,5],["Ken",2,5],["Rob",3,5],["John",0.5,2.5]];
const weekFiveAwards = [["Best Business Decision","Andy. Sold the Chargers without providing a vehicle history report."],["Most Expensive Free Trade","Bernardo. Paid nothing. Still feels overcharged."],["Unauthorized Achievement","Rob. Three wins without consulting his financial interests."],["Comeback Player of the Week","Art. Finally playing down to expectations."],["Best Use of Half a Point","John. Proof of life for the league office."],["Longest Acceptance Speech for an Unfinished Season","Rico. Please, the restaurant is closing."]];
function WeekFiveNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 5</div>
      <h2>Rob, This Could Have Been an Email to Your Therapist.</h2>
      <p className="newsletterDeck">A suspicious trade, an accidental winning streak, and John turning disappointment into a retirement plan.</p>
      <blockquote>“The other eight owners are apparently here for the newsletter.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 5 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM — WEEK 5</span><h3>Rob, This Could Have Been an Email to Your Therapist.</h3></header>
          <NewsletterParagraphs text={"This league pays you to finish first or last. Ten owners. Two winning strategies.\n\nAnd somehow, most of us have chosen a third option: **donating $20 and checking the standings like something is going to happen.**\n\nWeek 5 featured a suspicious trade, an accidental winning streak, and John continuing to turn disappointment into a retirement plan."} />
          {weekFiveSections.map(([title, text]) => (
            <article key={title}><h3>{title}</h3><NewsletterParagraphs text={text} /></article>
          ))}
          <section className="newsletterStandings" aria-label="Week 5 standings">
            <h3>The standings: Find your donation</h3>
            {weekFiveStandings.map(([owner, week, total]) => (
              <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
                <span><strong>{owner}</strong><small>Week 5: +{week} points</small></span><strong>{total} pts</strong>
              </div>
            ))}
            <small className="newsletterFootnote">Equal totals are grouped without applying tiebreakers. Points earned before the trade remain with their original owners.</small>
          </section>
          <article><h3>Week 5 awards</h3><ul>{weekFiveAwards.map(([award, text]) => <li key={award}><strong>{award}:</strong> {text}</li>)}</ul></article>
          <footer className="newsletterSignoff">
            <p>Five weeks down. Rico is chasing the Top payout. John is protecting the Bottom payout.</p>
            <p><strong>The other eight owners are apparently here for the newsletter.</strong></p>
          </footer>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 4 — The Basement Has a Waiting List</summary>
        <WeekFourNewsletter />
      </details>
    </section>
  );
}

const weekFourSections = [["👑 RICO: THE PODCAST THREAT LEVEL IS NOW ORANGE","Jed York | 9 points | Week 4: 2–1","Chicago and Seattle won. Buffalo lost to Anthony’s Patriots.\n\nRico remains alone at the top.\n\nFour weeks in first place is dangerous. This is how a man goes from checking scores to saying things like:\n\n**“People don’t understand how I evaluate talent.”**\n\nRico, you picked three football teams.\n\nYou did not discover penicillin.\n\nWe are one more good week away from him recording a podcast in his parked car called *The Winning Mindset.*\n\nFirst guest: himself.\n\nFirst question: “How do you stay so humble?”\n\nEpisode length: three hours."],["🚀 ANTHONY: PLEASE STOP TURNING IT OFF AND ON","Quest for Shiva | 8 points | Week 4: 3–0","Dallas won. Kansas City won. New England won.\n\nAnthony’s last three weeks:\n\n**3–0. Then 1–2. Then 3–0.**\n\nHis roster performs like the Wi-Fi at a cheap hotel.\n\nSometimes it streams in 4K.\n\nSometimes you have to stand next to the bathroom holding your phone above your head.\n\nThis week, full bars.\n\nEven better, New England beat Rico’s Buffalo. Anthony gained a point while denying Rico one.\n\n**That’s the league equivalent of passing somebody on the freeway and slowing down in front of them.**\n\nAnthony is now one point behind.\n\nPlease, Anthony. For all of us.\n\nStop the podcast."],["🚨 ART’S LOSING STRATEGY HAS FAILED ANOTHER INSPECTION","Takin Da Browns to Da Super Bowl | 8 points | Week 4: 2–1","Cleveland and Indianapolis won. Las Vegas lost.\n\nArt has collected **five wins in two weeks.**\n\nBrowns. Colts. Raiders.\n\nWe keep making fun of this roster, and it keeps producing results.\n\nAt some point, this becomes our problem.\n\nLast week, we said Art ordered the basement and got a suite.\n\nThis week, he called the front desk to complain and they gave him complimentary breakfast.\n\n**The man cannot catch a loss without two wins coming with it.**\n\nThe Browns are 3–1.\n\nHis team name used to be a bathroom joke.\n\nNow it’s making the rest of us uncomfortable."],["😤 DAVID: YOUR CALL IS IMPORTANT TO US","Salvadorks | 7 points | Week 4: 1–2","Baltimore won. Cincinnati and Philadelphia lost.\n\nDavid began this season looking like Rico’s main competition.\n\nNow Anthony and Art have eight points, and David has seven.\n\nHe’s been standing in the championship line for a month, and two guys just walked past him saying:\n\n**“We know somebody inside.”**\n\nThe Ravens are helping.\n\nThe Bengals and Eagles are those coworkers who reply “Looks great!” to the project after you’ve already done all the work.\n\nLast week, David wanted a manager.\n\nThis week, he has a case number."],["🚂 ROD: THE GIANTS HAVE BECOME A DEPENDABLE LIFE CHOICE","I cho cho choose u | 7 points | Week 4: 2–1","The Giants and Rams won. Denver lost.\n\nRod keeps adding two wins a week.\n\nNo dramatic speeches. No perfect sweeps. Just quietly creeping up behind people like a shopping cart in a sloped parking lot.\n\nAnd the Giants are contributing again.\n\n**We have reached the part of the season where “thank God I drafted the Giants” is a sentence somebody can say without a concussion assessment.**\n\nRod now shares seven points with David.\n\nDavid brought a spreadsheet.\n\nRod brought a train whistle.\n\nSame destination."],["🏄 ANDY: TWO GOOD TEAMS AND A DEPENDENT","SurferGuy 69 | 6 points | Week 4: 2–1","Green Bay and San Francisco won.\n\nThe Chargers lost again and are **0–4**.\n\nThe 49ers are 4–0.\n\nThe Chargers are 0–4.\n\nAndy has somehow drafted both the employee of the month and the guy who keeps microwaving fish in the break room.\n\nGreen Bay is just trying to get through the shift.\n\nSix points keeps Andy in the middle.\n\n**He’s too successful to collect the Bottom prize and too burdened by the Chargers to relax about the Top.**\n\nSurferGuy has caught a wave.\n\nUnfortunately, somebody tied a refrigerator to his ankle."],["⚖️ BERNARDO: THE COMMISSIONER HAS INVESTIGATED AND FOUND HIMSELF ENTERTAINING","Tua in the Pink | 5 points | Week 4: 2–1","Carolina beat Rob’s Detroit on Sunday night.\n\nAtlanta beat John’s New Orleans **45–24** on Monday night.\n\nTwo prime-time wins.\n\nBoth against owners in the Bottom race.\n\n**I spent Sunday and Monday personally escorting Rob and John toward the money while escorting myself away from it.**\n\nThat’s leadership.\n\nThat’s service.\n\nThat’s apparently a terrible financial decision.\n\nArizona lost, so at least one of my teams respects the original business plan.\n\nI now have five points and sole possession of the position known as:\n\n**“Thanks for organizing this, Bernardo.”**\n\nThere is no cash prize for that position.\n\nI checked. I wrote the rules."],["🪑 KEN: PLEASE STOP USING THE EMERGENCY EXIT","Kick Names, Take Ass | 3 points | Week 4: 0–3","Jets: lost.\n\nSteelers: lost.\n\nTitans: lost.\n\nKen started this season with two wins in Week 1.\n\nHe has added **one win in the three weeks since.**\n\nThat opening week was apparently a signing bonus.\n\nKen isn’t collecting points anymore. He’s preserving them in their original packaging.\n\n**“Never used. Like new. Three points. No lowball offers.”**\n\nBut in this league, that might work.\n\nHe is now only one point above Rob and John.\n\nThe Bottom race has received a résumé.\n\nIt contains several unexplained gaps in productivity."],["💀 ROB: PERFORMANCE REVIEW — EXCEEDS EXPECTATIONS","Japilino | 2 points | Week 4: 0–3","Detroit, Houston and Tampa Bay all lost.\n\nLast week, we criticized Detroit for winning and undermining Rob’s Bottom strategy.\n\nApparently the message reached management.\n\nThis week, nobody contributed anything.\n\n**Finally. A team that listens.**\n\nHouston and Tampa Bay are both 0–4.\n\nRob isn’t carrying dead weight.\n\nHe’s operating a coordinated program.\n\nIf this were a regular fantasy league, we’d be concerned.\n\nIn Top or Bottom, we have to say:\n\n**“Excellent work. Please continue doing absolutely nothing.”**"],["🪦 JOHN: THE BASEMENT LEASE HAS BEEN RENEWED","Football is Life | 2 points | Week 4: 0–3","Miami lost. Washington lost. New Orleans lost.\n\nJohn has corrected that troubling habit of winning one game per week.\n\nZero wins. No unnecessary ambition.\n\nThe Saints allowed 45 points Monday night.\n\nJohn could have turned it off early, but sometimes you want to stay until the end of a good performance review.\n\n**“Football is Life” is starting to sound less like a team name and more like something he says while staring out a rainy window.**\n\nHe and Rob remain tied at two league points.\n\nNeither gained an inch.\n\nNeither wanted to.\n\nThis is the first championship race that could be settled by checking who has the stronger commitment to sitting down."]];
const weekFourDamage = [["Rico","2–1",9,"Shopping for podcast microphones"],["Anthony","3–0",8,"Wi-Fi restored"],["Art","2–1",8,"Still failing to fail"],["David","1–2",7,"On hold with customer service"],["Rod","2–1",7,"Train whistle getting louder"],["Andy","2–1",6,"Claiming the Chargers as a dependent"],["Bernardo","2–1",5,"Paid in appreciation"],["Ken","0–3",3,"Points still in original packaging"],["Rob","0–3",2,"Doing nothing, professionally"],["John","0–3",2,"Renewed the basement lease"]];
function WeekFourNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 4</div>
      <h2>The Basement Has a Waiting List</h2>
      <p className="newsletterDeck">Anthony sweeps, Art continues failing to be terrible, and three owners go 0–3. Apparently the Bottom race has a hiring department.</p>
      <blockquote>“The empty chair has declined. It wants a more competitive league.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 4 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead"><span>TOP OR BOTTOM — WEEK 4</span><h3>The Basement Has a Waiting List</h3></header>
          <NewsletterParagraphs text={"**Four weeks. Ten owners. Several people now claiming this was their plan all along.**\n\nLast week, we questioned whether some owners were accidentally winning.\n\nThis week, three owners went **0–3**.\n\nApparently they read the newsletter and said:\n\n**“You want commitment? We’ll show you commitment.”**\n\nMeanwhile, Anthony swept, Art continues failing to be terrible, and Rico remains in first despite our repeated requests that he stop.\n\nLet’s review the damage."} />
          {weekFourSections.map(([title, meta, text]) => (
            <article key={title}><h3>{title}</h3><p><strong>{meta}</strong></p><NewsletterParagraphs text={text} /></article>
          ))}
          <section className="newsletterStandings" aria-label="Week 4 damage report">
            <h3>📊 WEEK 4 DAMAGE REPORT</h3>
            {weekFourDamage.map(([owner, week, total, diagnosis]) => (
              <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
                <span><strong>{owner} • Week 4: {week}</strong><small>{diagnosis}</small></span><strong>{total} pts</strong>
              </div>
            ))}
            <small className="newsletterFootnote">Totals use our Week 3 totals and saved draft rosters, assuming no roster changes. Equal totals are grouped without assigning tiebreaker positions.</small>
          </section>
          <article><h3>👻 NOBODY WANTED US REPORT™</h3><p><strong>Minnesota: 4–0 | Jacksonville: 3–1</strong></p><NewsletterParagraphs text={"Both original undrafted teams won again. Their combined record is now **7–1**.\n\nSeven wins.\n\nRob and John have **four combined**.\n\nThey drafted six teams between them.\n\nThe empty chair drafted zero and somehow won the argument.\n\nLast week, we suggested inviting the chair to next year’s draft.\n\n**This week, the chair has declined.**\n\nIt wants a more competitive league.\n\nMinnesota remains undefeated, which means every week we publish this section, we are essentially issuing a written confession."} /></article>
          <footer className="newsletterSignoff"><h3>🏆 COMMISSIONER’S FINAL WORD</h3><NewsletterParagraphs text={"Anthony is chasing Rico.\n\nArt is still trying to figure out how his questionable decisions became good decisions.\n\nKen has joined Rob and John in a race that looks suspiciously like three men refusing to get off the couch.\n\nAnd I’m stuck in the middle, writing jokes about everybody while they compete for my money."} /><strong>Commissioner Bernardo 🏈</strong><small>Top or Bottom: The only league where “my teams went 0–3” might be followed by “drinks are on me.”</small></footer>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 3 — Task Failed Successfully</summary>
        <WeekThreeNewsletter />
      </details>
    </section>
  );
}

function WeekThreeNewsletter() {
  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM • WEEK 3</div>
      <h2>Task Failed Successfully</h2>
      <p className="newsletterDeck">Some owners drafted like they were trying to lose… and accidentally ended up on the winning side. Art sweeps, Rico threatens to start a podcast, and the Bottom race gets personal.</p>
      <blockquote>“This man ordered the basement and got upgraded to a suite.”</blockquote>
      <details className="newsletterIssue">
        <summary>Read the Week 3 newsletter <span>↓</span></summary>
        <div className="newsletterBody" style={{fontSize:'1rem'}}>
          <header className="newsletterLead">
            <span>TOP OR BOTTOM — WEEK 3</span>
            <h3>Task Failed Successfully</h3>
          </header>
          <NewsletterParagraphs text={"**Some of you drafted to win. Some of you drafted to lose. After three weeks, we’re starting to suspect neither group knew what the hell they were doing.**\n\nWelcome back to the only league where you can watch your team score a touchdown and yell:\n\n**“YOU INCONSIDERATE PIECE OF SHIT.”**\n\nThis week’s biggest story: owners who looked like they were building a last-place roster are suddenly on the winning side.\n\nTurns out you can’t even trust bad teams to be bad anymore.\n\nWhich brings us to our Employee of the Week."} />
          {weekThreeSections.map(([title, meta, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p><strong>{meta}</strong></p>
              <NewsletterParagraphs text={text} />
            </article>
          ))}
          <section className="newsletterStandings" aria-label="Week 3 damage report">
            <h3>📊 THE DAMAGE REPORT</h3>
            {weekThreeDamage.map(([owner, week, total, diagnosis]) => (
              <div key={owner} className="newsletterStandingRow" style={{gridTemplateColumns:'minmax(0,1fr) auto'}}>
                <span><strong>{owner} • Week 3: {week}</strong><small>{diagnosis}</small></span>
                <strong>{total} pts</strong>
              </div>
            ))}
            <small className="newsletterFootnote">Totals use the saved draft rosters, assuming no roster changes. Tied totals are grouped without assigning tiebreaker positions.</small>
          </section>
          <article>
            <h3>👻 THE “NOBODY WANTED US” REPORT</h3>
            <p><strong>Minnesota: 3–0 | Jacksonville: 2–1</strong></p>
            <NewsletterParagraphs text={"The two teams we left undrafted have five combined wins.\n\nMinnesota alone has more wins than Rob’s entire roster.\n\nAnd John’s.\n\nAnd as many as mine.\n\n**An empty chair could have drafted Minnesota and outperformed several paying members of this league.**\n\nWe should invite the chair next season.\n\nIt’s available on draft night, doesn’t argue about the rules, and has already demonstrated excellent judgment by staying out of the group chat."} />
          </article>
          <footer className="newsletterSignoff">
            <h3>🏆 COMMISSIONER’S CLOSING STATEMENT</h3>
            <NewsletterParagraphs text={"Art looks like he tried to lose and accidentally became good.\n\nDavid tried to be good and now has to explain why he’s tied with Art.\n\nRob and John are trying to stay down, but their teams keep showing occasional signs of employment.\n\nAnd Rico is one more good week away from starting a podcast.\n\n**For the sake of all ten owners, somebody stop that man.**"} />
            <strong>Commissioner Bernardo 🏈</strong>
            <small>Top or Bottom: You can win by losing. Apparently, you can also lose at losing.</small>
          </footer>
        </div>
      </details>
      <details style={{marginTop:32}}>
        <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'12px 0',fontSize:14}}>Previous issue: Week 2 — Rico Is Getting Suspicious</summary>
        <WeekTwoNewsletter />
      </details>
    </section>
  );
}

function WeekTwoNewsletter() {
  const standings = [
    ['1', 'Rico', 'Jed York', '5.0'],
    ['2', 'David', 'Salvadorks', '5.0'],
    ['3', 'Anthony', 'Quest for Shiva', '4.0'],
    ['4', 'Andy', 'SurferGuy 69', '3.0'],
    ['5', 'Art', 'Takin Da Browns to Da Super Bowl', '3.0'],
    ['6', 'Rod', 'I cho cho choose u', '3.0'],
    ['7', 'Bernardo', 'Tua in the Pink', '2.0'],
    ['8', 'Ken', 'Kick Names, Take Ass', '2.0'],
    ['9', 'Rob', 'Japilino', '1.0'],
    ['10', 'John', 'Football is Life', '1.0'],
  ];

  return (
    <section className="card newsletterCard">
      <div className="newsletterKicker">📰 THIS WEEK IN TOP OR BOTTOM</div>
      <h2>Rico Is Getting Suspicious</h2>
      <p className="newsletterDeck">
        Rico remains in first, Anthony goes 3–0, Ken answers a strong Week 1
        by going 0–3, and undrafted Minnesota is somehow still undefeated.
      </p>

      <blockquote>
        “Thirty teams selected. Ten owners. Hundreds of years of combined
        football knowledge. And we collectively looked at an undefeated NFL
        team and said: Nah.”
      </blockquote>

      <details className="newsletterIssue">
        <summary>Read the Week 2 newsletter <span>↓</span></summary>
        <div className="newsletterBody">
          <header className="newsletterLead">
            <span>WEEK 2 NEWSLETTER</span>
            <h3>Rico Is Getting Suspicious</h3>
            <p>10 owners. 30 drafted teams. 2 free agents. And apparently Rico has learned how football works.</p>
          </header>

          <p>
            Week 2 is officially over, and we need to address the elephant in
            the room: <strong>Rico is still in first place.</strong> This is no
            longer funny. Well… it’s still pretty funny.
          </p>

          <article>
            <span className="newsletterLabel">🚨 BREAKING NEWS</span>
            <h3>Rico remains in first place</h3>
            <p><strong>Rico — Jed York — 5.0 points</strong></p>
            <p>
              Rico added two wins in Week 2. Seattle and Buffalo delivered;
              Chicago prevented another perfect week. Thank you, Bears. The
              league appreciates your service.
            </p>
          </article>

          <article>
            <span className="newsletterLabel">🥈 DAVID REFUSES TO GO AWAY</span>
            <h3>Doing everything right—and still second</h3>
            <p><strong>David — Salvadorks — 5.0 points</strong></p>
            <p>
              David also went 2–1 and remains tied with Rico. The tiebreaker
              keeps Rico ahead, which means Rico still gets to tell everyone
              he’s in first. That’s probably the worst part.
            </p>
          </article>

          <article>
            <span className="newsletterLabel">🚀 BIGGEST MOVE OF THE WEEK</span>
            <h3>Anthony went 3-for-3</h3>
            <p><strong>Anthony — Quest for Shiva — 4.0 points</strong></p>
            <p>
              Dallas, Kansas City and New England completed the sweep. Anthony
              jumped from the giant one-point traffic jam directly into the
              championship conversation. Someone check his roster for
              performance-enhancing substances.
            </p>
          </article>

          <article>
            <span className="newsletterLabel">📈 MOVING UP</span>
            <h3>Andy and Art are alive</h3>
            <p>
              Andy caught two wins and is paddling toward the front.
              Meanwhile, Art also went 2–1—and yes, the Browns won.
              “Takin Da Browns to Da Super Bowl” suddenly looks approximately
              4% less ridiculous.
            </p>
          </article>

          <article>
            <span className="newsletterLabel">😐 THE MIDDLE</span>
            <h3>Bernardo, Ken and Rod</h3>
            <p>
              Carolina did the heavy lifting for Bernardo. Ken entered Week 2
              alone in third and responded by going 0–3. Rod owned both teams
              in Monday night’s Rams-Giants game, allowing him to win and lose
              at the same time. Impressive efficiency.
            </p>
          </article>

          <article>
            <span className="newsletterLabel">💀 BOTTOM WATCH</span>
            <h3>Rob has activated Bottom Mode™</h3>
            <p>
              Detroit, Houston and Tampa Bay all lost, leaving Rob at one
              point. John also sits at one after accidentally winning his
              first game. We officially have a Bottom championship race.
            </p>
          </article>

          <section className="newsletterStandings" aria-label="Week 2 standings">
            <span className="newsletterLabel">OFFICIAL STANDINGS</span>
            {standings.map(([rank, owner, team, points]) => (
              <div className="newsletterStandingRow" key={owner}>
                <b>{rank}</b>
                <span><strong>{owner}</strong><small>{team}</small></span>
                <strong>{points}</strong>
              </div>
            ))}
            <small className="newsletterFootnote">
              Tied teams are ordered using the league point-differential tiebreaker.
            </small>
          </section>

          <article>
            <span className="newsletterLabel">👻 NOBODY WANTED US REPORT</span>
            <h3>Minnesota is 2–0—and none of us drafted them</h3>
            <p>
              Thirty teams selected. Ten owners. Three selections each.
              Hundreds of years of combined football knowledge.* We
              collectively looked at an undefeated NFL team and said “Nah.”
            </p>
            <small>*Combined football knowledge estimate has not been independently verified.</small>
          </article>

          <article className="newsletterPayout">
            <span className="newsletterLabel">🏆 IF THE SEASON ENDED TODAY</span>
            <p><strong>TOP: Rico — 5 points</strong></p>
            <p><strong>BOTTOM: John — 1 point</strong></p>
            <p>
              The dangerous place is the middle. Nobody gets paid for seventh.
              Nobody gets paid for fourth. Nobody remembers fifth.
              <strong> In Top or Bottom, mediocrity is the enemy.</strong>
            </p>
          </article>

          <footer className="newsletterSignoff">
            <h3>Week 3 storylines</h3>
            <p>
              Can Rico’s unnecessary Cinderella story continue? Can David
              finally take first? Can Anthony repeat his monster week? Will
              Minnesota go 3–0 while sitting completely undrafted? And who
              will pretend by Sunday night that they were trying to finish
              last all along?
            </p>
            <strong>Commissioner Bernardo 🏈</strong>
            <small>Where first place gets paid, last place gets paid, and everyone in between made terrible life choices.</small>
          </footer>
        </div>
      </details>
    </section>
  );
}

function SummaryStat({ icon, label, value, detail }) {

  return (

    <div className="summaryStat">

      <span className="summaryIcon">{icon}</span>

      <div><small>{label}</small><strong>{value}</strong><em>{detail}</em></div>

    </div>

  );

}

function Standings({ league }) {
  const sorted = sortOwners(league.owners);
  return (
    <section className="card flush standingsCard">
      <div className="pageTitle">Standings</div>
      <div className="goldRule" />
      <p className="bodyText" style={{marginBottom:16}}>Open an owner’s points breakdown to see what each NFL team earned for that owner. Points earned before a trade stay with the original owner.</p>
      {sorted.map((o, i) => (
        <div key={o.id}>
          <OwnerRow league={league} owner={o} rank={i + 1} detailed leader={i === 0} bottom={i === sorted.length - 1} />
          <details style={{padding:'0 8px 16px'}}>
            <summary style={{cursor:'pointer',color:'var(--gold2)',padding:'10px 0',fontSize:16}}>Points breakdown — {o.ownerName}</summary>
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:14,textAlign:'left'}}>
                <caption style={{textAlign:'left',padding:'8px 0',color:'#aaa'}}>NFL results while owned • 1 point per win, 0.5 per tie</caption>
                <thead><tr><th scope="col">NFL team</th><th scope="col">W–L–T</th><th scope="col">Earned</th></tr></thead>
                <tbody>
                  {[...new Set([...o.teams, ...Object.keys(o.teamContributions || {})])].map(team => {
                    const result = o.teamContributions?.[team] || {points:0,wins:0,losses:0,ties:0};
                    return <tr key={team}>
                      <th scope="row" style={{padding:'12px 8px 12px 0',borderTop:'1px solid #333',fontWeight:400}}>
                        {fullNames[team] || team}
                        <span style={{display:'block',color:'#aaa',fontSize:13}}>{o.teams.includes(team) ? 'Current roster' : 'Former team • points retained'}</span>
                      </th>
                      <td style={{whiteSpace:'nowrap',borderTop:'1px solid #333'}}>{result.wins}–{result.losses}–{result.ties}</td>
                      <td style={{color:'var(--gold2)',fontWeight:800,borderTop:'1px solid #333'}}>{Number(result.points).toFixed(1)}</td>
                    </tr>;
                  })}
                </tbody>
                <tfoot><tr><th scope="row" colSpan={2} style={{padding:'12px 0'}}>Owner total</th><td style={{fontWeight:800,color:'var(--gold2)'}}>{Number(o.points).toFixed(1)}</td></tr></tfoot>
              </table>
            </div>
          </details>
        </div>
      ))}
      <h2 style={{fontSize:20}}>Completed trades</h2>
      {league.trades.filter(t => t.status === 'completed').length === 0 ? <p>No completed trades.</p> :
        league.trades.filter(t => t.status === 'completed').map(t => (
          <article key={t.id} style={{padding:'14px 0',borderTop:'1px solid #333',fontSize:16,lineHeight:1.6}}>
            <strong>{t.proposerName} ↔ {t.recipientName}</strong>
            {(t.items || []).map(item => {
              const from = league.owners.find(o => o.id === Number(item.fromOwnerId));
              const toId = Number(item.fromOwnerId) === t.proposerOwnerId ? t.recipientOwnerId : t.proposerOwnerId;
              const to = league.owners.find(o => o.id === toId);
              return <div key={item.team}>{fullNames[item.team] || item.team}: {from?.ownerName} → {to?.ownerName}</div>;
            })}
            <div style={{color:'#bbb',fontSize:14}}>Effective {new Date(t.completedAt).toLocaleString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})} PT • No fee</div>
            <div style={{color:'#bbb',fontSize:14}}>Earlier points remain with the original owner.</div>
          </article>
        ))}
    </section>
  );
}

function OwnerRow({

  league, owner, rank, detailed = false, leader = false, bottom = false,

}) {

  const pd = Number(owner.pointDifferential || 0);

  return (

    <div className={`ownerRow ${leader ? 'leaderRow' : ''} ${bottom ? 'bottomRow' : ''}`}>

      <div className="rank">{leader ? '♛' : rank}</div>

      <div className="ownerInfo">

        <strong>{owner.teamName}</strong>

        <small>

          {owner.ownerName}

          {owner.commissioner ? ' • Commissioner' : ''}

          {detailed ? ` • PD ${pd > 0 ? '+' : ''}${pd}` : ''}

        </small>

        <div className="teamChips">

          {owner.teams.map(team => (

            <TeamBadge key={team} team={team} status={league.teamStatus?.[team]} />

          ))}

        </div>

      </div>

      {detailed && <div className="points">{Number(owner.points || 0).toFixed(1)}</div>}

    </div>

  );

}

function TeamBadge({ team, status, large = false }) {

  return (

    <span

      className={`teamBadge ${large ? 'largeBadge' : ''} ${status || ''}`}

      title={`${fullNames[team] || team}${status ? ` • ${status}` : ''}`}

    >

      <Image src={logoUrl(team)} alt="" width={40} height={40} />

      <b>{team}</b>

      {status && <i />}

    </span>

  );

}

function Schedule({ league }) {

  const [games, setGames] = useState(

    (league.games || []).filter(game => game.week === league.currentWeek)

  );

  const [week, setWeek] = useState(league.currentWeek || 1);

  const [loading, setLoading] = useState(false);

  useEffect(() => {

    let cancelled = false;

    const initial = (league.games || []).filter(game => game.week === week);

    if (initial.length) {

      setGames(initial);

      setLoading(false);

      return;

    }

    setLoading(true);

    fetch(

      `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=2026&seasontype=2&week=${week}`

    )

      .then(response => {

        if (!response.ok) throw new Error('Schedule unavailable');

        return response.json();

      })

      .then(payload => {

        if (cancelled) return;

        setGames((payload.events || []).map(event => {

          const competition = event.competitions?.[0];

          const teams = competition?.competitors || [];

          const home = teams.find(team => team.homeAway === 'home');

          const away = teams.find(team => team.homeAway === 'away');

          return {

            id: event.id,

            date: event.date,

            completed: Boolean(competition?.status?.type?.completed),

            status: competition?.status?.type?.shortDetail || '',

            home: normalizeTeam(home?.team?.abbreviation),

            away: normalizeTeam(away?.team?.abbreviation),

            homeScore: Number(home?.score || 0),

            awayScore: Number(away?.score || 0),

          };

        }));

      })

      .catch(() => {

        if (!cancelled) setGames([]);

      })

      .finally(() => {

        if (!cancelled) setLoading(false);

      });

    return () => { cancelled = true; };

  }, [week, league.games]);

  return (

    <>

      <section className="card scheduleHead">

        <div className="pageTitle">NFL Schedule</div>

        <div className="subtleNote">

          Refresh the page to check for updated scores and game status.

        </div>

        <div className="weekScroller">

          {Array.from({ length: 18 }, (_, i) => (

            <button

              key={i + 1}

              className={week === i + 1 ? 'selected' : ''}

              onClick={() => setWeek(i + 1)}

            >

              W{i + 1}

            </button>

          ))}

        </div>

      </section>

      <section className="card gameList">

        {loading ? (

          <div className="emptyState">Loading Week {week}…</div>

        ) : games.length ? (

          [...games]

            .sort((a, b) => new Date(a.date) - new Date(b.date))

            .map(game => <GameRow key={game.id} game={game} />)

        ) : (

          <Empty text="Schedule unavailable for this week. Try refreshing." />

        )}

      </section>

    </>

  );

}

function GameRow({ game }) {

  return (

    <div className="gameRow">

      <div className="gameMeta">

        <span>{fmtDate(game.date)}</span>

        <b className={game.completed ? 'final' : 'upcoming'}>

          {game.completed ? 'FINAL' : game.status}

        </b>

      </div>

      <GameTeam

        team={game.away}

        score={game.awayScore}

        winner={game.completed && game.awayScore > game.homeScore}

      />

      <GameTeam

        team={game.home}

        score={game.homeScore}

        winner={game.completed && game.homeScore > game.awayScore}

      />

    </div>

  );

}

function GameTeam({ team, score, winner }) {

  return (

    <div className={`gameTeam ${winner ? 'winner' : ''}`}>

      <Image src={logoUrl(team)} alt="" width={40} height={40} />

      <span>{fullNames[team] || team}</span>

      <strong>{score}</strong>

    </div>

  );

}

function MyTeam({ league, owner, selectedOwner, setSelectedOwner }) {

  return (

    <>

      <section className="card">

        <div className="sectionTitle">MY TEAM</div>

        <label className="fieldLabel">Owner preview</label>

        <select

          className="select"

          value={selectedOwner}

          onChange={e => setSelectedOwner(Number(e.target.value))}

        >

          {league.owners.map(o => (

            <option key={o.id} value={o.id}>{o.ownerName} — {o.teamName}</option>

          ))}

        </select>

        <div className="subtleNote">Choose an owner to preview the roster.</div>

      </section>

      <section className="card profileCard">

        <div className="avatar">{owner.ownerName.slice(0, 1)}</div>

        <div>

          <div className="profileName">{owner.teamName}</div>

          <div className="muted">

            {owner.ownerName}{owner.commissioner ? ' • Commissioner' : ''}

          </div>

          <div className="ownerTotal">{Number(owner.points || 0).toFixed(1)} points</div>

        </div>

      </section>

      <section className="card">

        <div className="sectionTitle">NFL TEAMS</div>

        {owner.teams.map(team => (

          <div className="nflTeam" key={team}>

            <TeamBadge team={team} status={league.teamStatus?.[team]} large />

            <div>

              <strong>{fullNames[team]}</strong>

              <small>Points earned for {owner.ownerName}: {Number(owner.teamContributions?.[team]?.points || 0).toFixed(1)}</small>

            </div>

          </div>

        ))}

      </section>

    </>

  );

}


function leagueTransactions(league) {
  return [
    ...league.addDropRequests.map(m => ({...m, kind:'adddrop', key:'adddrop-'+m.id, timestamp:m.completedAt || m.submittedAt})),
    ...league.trades.map(m => ({...m, kind:'trade', key:'trade-'+m.id, timestamp:m.completedAt || m.submittedAt}))
  ].sort((a,b) => new Date(b.timestamp)-new Date(a.timestamp));
}
function WeekElevenTradeNotice({league}) {
  const moves = [
    {from:'Rod', give:'NYG', to:'Rob', receive:'HOU', label:'Rob receives the New York Giants; Rod receives the Houston Texans.'},
    {from:'Andy', give:'BAL', to:'Rob', receive:'DET', label:'Rob receives the Baltimore Ravens; Andy receives the Detroit Lions.'},
  ];
  const ownerId = name => league.owners.find(o => o.ownerName === name)?.id;
  const announced = moves.filter(move => !(league.trades || []).some(t =>
    t.status === 'completed' && Date.parse(t.completedAt) >= Date.parse('2026-11-17T08:00:00Z') &&
    t.items?.some(i => i.team === move.give && Number(i.fromOwnerId) === Number(ownerId(move.from))) &&
    t.items?.some(i => i.team === move.receive && Number(i.fromOwnerId) === Number(ownerId(move.to)))
  ));
  if (!announced.length) return null;
  return <section aria-label="Announced trades" style={{borderTop:'1px solid #333',padding:'16px 0'}}>
    <h3 className="sectionTitle">ANNOUNCED TRADES · EFFECTIVE TUESDAY, NOVEMBER 17</h3>
    <ul>{announced.map(move => <li key={move.give}>{move.label}</li>)}</ul>
    <p className="subtleNote">These trades take effect in Week 11. All points through Week 10 stay with the original owners.</p>
  </section>;
}
function TransactionLedger({league, limit, onViewAll}) {
  const all=leagueTransactions(league);
  const rows=limit ? all.slice(0,limit) : all;
  return <section className="card" aria-label={limit ? 'Recent transactions' : 'All league transactions'}>
    <div className="cardHeader"><h2 className="sectionTitle">{limit ? 'RECENT TRANSACTIONS' : 'LEAGUE TRANSACTION HISTORY'}</h2>
      {onViewAll && <button className="textButton" onClick={onViewAll}>View all ›</button>}
    </div>
    <p className="subtleNote">Earlier points stay with their original owners. New teams earn future points only. Dates shown in Pacific time.</p>
    <WeekElevenTradeNotice league={league} />
    {rows.length ? rows.map(m => <article key={m.key} style={{padding:'16px 0',borderTop:'1px solid #333',lineHeight:1.6}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
        <strong>{m.kind === 'adddrop' ? (m.ownerName || league.owners.find(o=>o.id===m.ownerId)?.ownerName)+' • Add / Drop' : m.proposerName+' ↔ '+m.recipientName+' • Trade'}</strong>
        <Status value={m.status} />
      </div>
      {m.kind === 'adddrop' ? <>
        <div><strong>Add:</strong> {fullNames[m.addTeam] || m.addTeam}</div>
        <div><strong>Drop:</strong> {fullNames[m.dropTeam] || m.dropTeam}</div>
        <div style={{color:'var(--gold2)'}}><span>$</span>{Number(m.fee || 0).toFixed(0)} • {['completed','paid'].includes(m.status) ? 'Paid' : 'Payment not confirmed'}</div>
      </> : <>
        {(m.items || []).map(item => {
          const from=league.owners.find(o=>o.id===Number(item.fromOwnerId));
          const toId=Number(item.fromOwnerId)===Number(m.proposerOwnerId) ? Number(m.recipientOwnerId) : Number(m.proposerOwnerId);
          return <div key={item.team}>{fullNames[item.team] || item.team}: {from?.ownerName} → {league.owners.find(o=>o.id===toId)?.ownerName}</div>;
        })}
        <div style={{color:'var(--gold2)'}}>No fee</div>
      </>}
      <small style={{color:'#bbb'}}>{m.status==='completed' ? 'Effective ' : 'Submitted '}{m.timestamp ? new Date(m.timestamp).toLocaleString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})+' PT' : 'Date unavailable'}</small>
    </article>) : <Empty text="No transactions yet." />}
  </section>;
}
function AvailableTeams({league}) {
  return <section className="card" aria-label="Available NFL teams">
    <h2 className="sectionTitle">AVAILABLE TEAMS</h2>
    <p className="subtleNote">$10 per add/drop • Prior wins do not transfer.</p>
    {league.freeAgents.length ? league.freeAgents.map(team=><div className="nflTeam" key={team}>
      <TeamBadge team={team} large /><div><strong>{fullNames[team] || team}</strong><small>Free agent</small></div>
    </div>) : <Empty text="No available teams." />}
  </section>;
}
function Moves({ league, owner }) {

  const [moveTab, setMoveTab] = useState('adddrop');

  const ownerMoves = league.addDropRequests.filter(x => x.ownerId === owner.id);

  const ownerTrades = league.trades.filter(

    x => x.proposerOwnerId === owner.id || x.recipientOwnerId === owner.id

  );

  return (

    <>

      <section className="card">

        <div className="pageTitle">Transactions</div>

        <div className="moveTabs">

          <button

            className={moveTab === 'adddrop' ? 'selected' : ''}

            onClick={() => setMoveTab('adddrop')}

          >Add / Drop</button>

          <button

            className={moveTab === 'trades' ? 'selected' : ''}

            onClick={() => setMoveTab('trades')}

          >Trades</button>

        </div>

      </section>

      <TransactionLedger league={league} />
      <AvailableTeams league={league} />
      {moveTab === 'adddrop' ? (

        <>

          <section className="card">

            <div className="sectionTitle">ADD / DROP</div>

            <p className="muted bodyText">

              $10 per completed move. First submitted gets priority.

              New team earns points only from the effective time forward.

            </p>

            <label className="fieldLabel">Drop from {owner.teamName}</label>

            <select className="select">

              <option>Select team to drop</option>

              {owner.teams.map(t => <option key={t}>{fullNames[t]}</option>)}

            </select>

            <label className="fieldLabel">Add free agent</label>

            <select className="select">

              <option>Select free agent</option>

              {league.freeAgents.map(t => <option key={t}>{fullNames[t]}</option>)}

            </select>

            <button className="primaryButton" disabled>

              Owner login required to submit

            </button>

          </section>

          <section className="card">

            <div className="sectionTitle">MY ADD / DROP HISTORY</div>

            {ownerMoves.length

              ? ownerMoves.map(m => <MoveRow key={m.id} move={m} />)

              : <Empty text="No add/drop requests yet." />}

          </section>



        </>

      ) : (

        <>

          <section className="card">

            <div className="sectionTitle">TRADES</div>

            <p className="muted bodyText">

              Trades are free. No 2-for-1 trades. Prior wins never transfer.

            </p>

            <button className="primaryButton" disabled>

              Owner login required to propose trade

            </button>

          </section>

          <section className="card">

            <div className="sectionTitle">MY TRADE HISTORY</div>

            {ownerTrades.length

              ? ownerTrades.map(t => <TradeRow key={t.id} trade={t} />)

              : <Empty text="No trade proposals yet." />}

          </section>

        </>

      )}

    </>

  );

}

function MoveRow({ move }) {

  return (

    <div className="historyRow">

      <div>

        <strong>{move.dropTeam} → {move.addTeam}</strong>

        <small>{fmtDate(move.submittedAt)} • ${Number(move.fee || 0).toFixed(0)}</small>

      </div>

      <Status value={move.status} />

    </div>

  );

}

function TradeRow({ trade }) {

  return (

    <div className="historyRow">

      <div>

        <strong>{trade.proposerTeam} ⇄ {trade.recipientTeam}</strong>

        <small>

          {(trade.items || []).map(i => i.team).join(' / ') || 'Teams pending'}

          {' • '}{fmtDate(trade.submittedAt)}

        </small>

      </div>

      <Status value={trade.status} />

    </div>

  );

}

function Status({ value }) {

  return <span className={`status ${statusClass(value)}`}>{value || 'unknown'}</span>;

}

function Empty({ text }) {

  return <div className="emptyState">{text}</div>;

}

function Commish({ league }) {

  const pendingAdds = league.addDropRequests.filter(x => x.status === 'pending');

  const pendingTrades = league.trades.filter(x => x.status === 'pending');

  return (

    <>

      <section className="card">

        <div className="pageTitle">Commissioner</div>

        <p className="muted bodyText">League oversight, moves and accounting.</p>

      </section>

      <div className="statGrid">

        <div className="card stat">

          <small>POT</small><strong>${league.pot.toFixed(0)}</strong>

        </div>

        <div className="card stat">

          <small>OWNERS</small><strong>{league.owners.length}</strong>

        </div>

        <div className="card stat">

          <small>PENDING</small><strong>{pendingAdds.length + pendingTrades.length}</strong>

        </div>

        <div className="card stat">

          <small>FREE AGENTS</small><strong>{league.freeAgents.length}</strong>

        </div>

      </div>

      <section className="card">

        <div className="sectionTitle">PENDING ADD / DROPS</div>

        {pendingAdds.length

          ? pendingAdds.map(m => <MoveRow key={m.id} move={m} />)

          : <Empty text="Nothing waiting." />}

      </section>

      <section className="card">

        <div className="sectionTitle">PENDING TRADES</div>

        {pendingTrades.length

          ? pendingTrades.map(t => <TradeRow key={t.id} trade={t} />)

          : <Empty text="Nothing waiting." />}

      </section>

      <section className="card">

        <div className="sectionTitle">ACCOUNTING</div>

        {league.accounting.length ? league.accounting.slice(0, 10).map(a => (

          <div className="historyRow" key={a.id}>

            <div>

              <strong>{a.teamName || a.ownerName || 'League'} • {a.type}</strong>

              <small>{fmtDate(a.createdAt)}</small>

            </div>

            <div className="money">${Number(a.amount || 0).toFixed(0)}</div>

          </div>

        )) : <Empty text="No accounting activity yet." />}

      </section>

      <section className="card">

        <div className="sectionTitle">DATA STATUS</div>

        <div className="statusDot">

          <i className={league.connected ? 'green' : 'amber'} />

          {league.connected ? 'League database connected' : 'Using saved league roster'}

        </div>

        <div className="subtleNote scoreStatus">

          Refresh the page to request updated NFL results.

        </div>

      </section>

    </>

  );

}

const leagueRuleSections = [
  {
    title: 'League & draft',
    rules: [
      '10 owners draft 3 NFL teams each in a 3-round snake draft.',
      'The 2 undrafted NFL teams become free agents.',
      'Every owner must maintain exactly 3 NFL teams.'
    ]
  },
  {
    title: 'Scoring',
    rules: [
      'Only NFL regular-season games count.',
      'Each NFL win earns 1 league point. A tie earns 0.5 points. A loss or bye earns 0.',
      'Weekly standings are updated after Monday Night Football.',
      'Prior wins do not transfer with an added or traded team. Scoring follows the applicable effective time.'
    ]
  },
  {
    title: 'Entry fee & payouts',
    rules: [
      'The entry fee is $20 per owner, creating a $200 starting pot.',
      'The highest league-point total wins 50% of the pot. The lowest league-point total wins the other 50%.',
      'Completed add/drop fees increase the league pot. Trades are free.'
    ]
  },
  {
    title: 'Tie-breakers',
    rules: [
      'Top prize: highest combined point differential across the owner’s 3 teams, then highest combined NFL points scored.',
      'Bottom prize: lowest combined point differential, then lowest combined NFL points scored.',
      'Combined NFL points scored means the actual football points scored by the teams, not league points earned for wins and ties.',
      'If owners remain tied after both tie-breakers, they split the applicable prize.'
    ]
  },
  {
    title: 'Add / drop & payment',
    rules: [
      'An owner may add only a team on the free-agent list and must drop a rostered team to keep exactly 3 teams.',
      'Priority goes to the first valid request, using the site’s recorded timestamp.',
      'Each completed add/drop costs $10. Payment is by Venmo and is due within 24 hours after approval; otherwise the request expires.',
      'A transaction is not valid until payment is received.',
      'The added team earns points only for eligible games that have not started at the effective submission time. Its earlier wins are not included.'
    ]
  },
  {
    title: 'Trades',
    rules: [
      'Trades are free and must exchange equal numbers of teams: 1-for-1, 2-for-2, or 3-for-3. No 2-for-1 trades.',
      'An owner may accept, deny, or counter an offer. Each offer or counteroffer expires after 48 hours.',
      'Trades require commissioner approval. Approved trades take effect when the weekly lock ends.',
      'Prior wins stay with their original owner; they do not transfer in a trade.'
    ]
  },
  {
    title: 'Weekly lock & commissioner',
    rules: [
      'Roster transactions are locked from the first game’s kickoff through the end of the final Monday game.',
      'The lock ends when the game is finished, rather than at a fixed timer deadline.',
      'The commissioner may correct accidental roster moves. Corrections must be logged and auditable.'
    ]
  }
];

function LeagueRules() {
  return (
    <div className="rulesPage">
      <section className="card">
        <div className="pageTitle">League Rules</div>
        <div className="goldRule" />
        <p className="muted bodyText">Top or Bottom • 2026 NFL regular season</p>
      </section>
      {leagueRuleSections.map(section => (
        <section className="card" key={section.title}>
          <h2 className="sectionTitle">{section.title}</h2>
          <ul className="leagueRulesList">
            {section.rules.map(rule => <li key={rule}>{rule}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
