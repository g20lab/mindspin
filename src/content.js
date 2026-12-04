/* NewsSpin content graph — v0.1.0
   Every story is either SIMULATED (sim:true, default) or a BACKGROUND profile (bg:true)
   written from general knowledge current to mid-2026 and not checked against today's news.
   No external sources are fetched. Artwork is procedurally generated illustration, not photography.
   Icon spec: 'i:name' line icon | 'cr:c1,c2,CODE' club roundel | 'pl:c1,c2,LABEL' player roundel | 'fl:code' flag roundel
   Art spec: [scene, colour1, colour2]  scenes: stadium net trophy city market tech science stage nature court clay track */

const D = '3 Dec 2026', D2 = '2 Dec 2026', D1 = '1 Dec 2026', D4 = '4 Dec 2026';
const SIM = 'NewsSpin simulated editorial';
const BG = 'NewsSpin background profile';

const club = (c1, c2, code) => `cr:${c1},${c2},${code}`;
const MCI = ['#6CABDD', '#1C2C5B'], ARS = ['#EF0107', '#FFFFFF'], LIV = ['#C8102E', '#00B2A9'],
  CHE = ['#034694', '#FFFFFF'], MUN = ['#DA291C', '#FBE122'], TOT = ['#FFFFFF', '#132257'],
  NEW = ['#241F20', '#FFFFFF'], AVL = ['#670E36', '#95BFE5'];

/* ---------- FOOTBALL: the deeply populated demonstration ---------- */
const HAALAND = {
  id: 'haaland', n: 'Erling Haaland', ic: `pl:${MCI[0]},${MCI[1]},9`,
  s: { k: 'Manchester City · Player', bg: true, h: 'Erling Haaland: the No. 9 built for records',
    d: 'Norway’s striker has turned City’s penalty area into his own postcode since arriving from Dortmund in 2022.',
    b: ['Haaland joined Manchester City from Borussia Dortmund in the summer of 2022 and finished his first Premier League season with 36 league goals, a record for a 38-game campaign, as City won the Treble.',
      'In January 2025 he signed a contract running to 2034, one of the longest deals in the competition’s history.',
      'Turn the inner ring to move through his career, goals, Norway, records and related matches.'],
    src: BG, dt: 'Profile', art: ['stadium', MCI[0], MCI[1]] },
  c: [
    { id: 'h_career', n: 'Career path', ic: 'i:career', rel: ['bvb', 'rbs_note', 'nor'],
      s: { k: 'Erling Haaland · Career', bg: true, h: 'Bryne to Manchester, via Molde, Salzburg and Dortmund',
        d: 'Born in Leeds in July 2000, raised in Bryne on Norway’s south-west coast.',
        b: ['Haaland came through at hometown club Bryne before Molde, then managed by Ole Gunnar Solskjær, signed him in 2017.',
          'Red Bull Salzburg brought him to Austria in January 2019. Twelve months later Borussia Dortmund bought him, and he scored at a rate close to a goal a game in the Bundesliga before City triggered his move in 2022.',
          'Each step followed the same pattern: a short adjustment period, then a flood of goals.'],
        src: BG, dt: 'Profile', art: ['trophy', MCI[0], '#d8b46a'] } },
    { id: 'h_goals', n: 'Premier League goals', ic: 'i:goal', rel: ['h_records', 'pl_mci_ars', 'pl_golden'],
      s: { k: 'Erling Haaland · Goals', bg: true, h: '36 in a season: the record that reset the scale',
        d: 'His debut Premier League campaign broke the 38-game scoring record; he won the Golden Boot again in 2023–24.',
        b: ['Haaland’s 36 league goals in 2022–23 passed the 34 shared by Andy Cole and Alan Shearer from the 42-game era, and the 32 managed in 38-game seasons by Mohamed Salah.',
          'He followed it with 27 the next season to retain the Golden Boot.',
          'This section will carry a live goal log once verified match data is connected.'],
        src: BG, dt: 'Profile', art: ['net', MCI[0], '#ffffff'] } },
    { id: 'h_norway', n: 'Norway', ic: 'fl:nor', rel: ['nor', 'intl_wc'],
      s: { k: 'Erling Haaland · International', bg: true, h: 'Norway’s talisman and the long road back to a World Cup',
        d: 'Senior debut in 2019; the focal point of the side that ended Norway’s men’s World Cup absence dating to 1998.',
        b: ['Haaland announced himself internationally at the 2019 Under-20 World Cup, scoring nine goals in a single match against Honduras.',
          'With Martin Ødegaard alongside him, he led Norway’s qualifying campaign for the expanded 2026 World Cup in North America.',
          'Background profile: tournament outcomes after mid-2026 are not included until verified.'],
        src: BG, dt: 'Profile', art: ['stadium', '#BA0C2F', '#00205B'] } },
    { id: 'h_records', n: 'Records', ic: 'i:star', rel: ['h_goals', 'ucl'],
      s: { k: 'Erling Haaland · Records', bg: true, h: 'Hat-tricks on debut, nine in a match and a ten-year contract',
        d: 'A short list of the marks that define him so far.',
        b: ['Hat-trick on his Champions League debut for Salzburg against Genk in September 2019.',
          'Nine goals in one Under-20 World Cup match. 36 Premier League goals in 2022–23. A contract to 2034 signed in January 2025.',
          'Records are listed from background knowledge and should be re-verified before publication.'],
        src: BG, dt: 'Profile', art: ['trophy', '#d8b46a', MCI[0]] } },
    { id: 'h_match', n: 'Last match', ic: 'i:results', rel: ['pl_mci_ars', 'mci_results'],
      s: { k: 'Premier League · Match report', h: 'Haaland double settles it as City edge Arsenal',
        d: 'Two first-half finishes, one header and one left-foot strike across the six-yard box.',
        sc: ['MCI', 2, 'ARS', 1, 'FT'],
        b: ['SIMULATED MATCH. This report is invented to demonstrate the match-report layout. It is not a real result.',
          'In this demonstration fixture Haaland scores twice before half-time, Arsenal pull one back after the break, and City hold on through eight minutes of stoppage time.'],
        src: SIM, dt: D2, art: ['stadium', MCI[0], ARS[0]] } },
    { id: 'h_bvb', n: 'Dortmund years', ic: club('#FDE100', '#000000', 'BVB'), rel: ['bvb', 'bundesliga'],
      s: { k: 'Erling Haaland · Bundesliga', bg: true, h: 'Two and a half seasons in yellow, 86 goals in 89 games',
        d: 'Dortmund was where Haaland became a global name.',
        b: ['Signed from Salzburg in January 2020, he scored on his debut off the bench with a hat-trick against Augsburg.',
          'He left for City in 2022 with a scoring record of 86 goals in 89 appearances across competitions.'],
        src: BG, dt: 'Profile', art: ['stadium', '#FDE100', '#000000'] } }
  ]
};

const CITY = {
  id: 'mci', n: 'Manchester City', ic: club(...MCI, 'MCI'),
  s: { k: 'Premier League · Manchester City', h: 'City edge Arsenal in a top-of-the-table night at the Etihad',
    d: 'Haaland scores twice; Arsenal finish strongly but cannot find a second.', sc: ['MCI', 2, 'ARS', 1, 'FT'],
    b: ['SIMULATED MATCH for prototype demonstration. Score, scorers and narrative are invented.',
      'Turn the middle ring for City’s players, manager, stadium, results and history.'],
    src: SIM, dt: D2, art: ['stadium', MCI[0], MCI[1]] },
  c: [HAALAND,
    { id: 'foden', n: 'Phil Foden', ic: `pl:${MCI[0]},${MCI[1]},47`, rel: ['mci_history', 'eng'],
      s: { k: 'Manchester City · Player', bg: true, h: 'Phil Foden: Stockport’s own, raised in City’s academy',
        d: 'Premier League Player of the Season for 2023–24.',
        b: ['Foden came through City’s academy and broke into Pep Guardiola’s first team as a teenager.',
          'His 2023–24 season brought the Premier League Player of the Season award and a fourth straight league title.'],
        src: BG, dt: 'Profile', art: ['stadium', MCI[0], '#ffffff'] } },
    { id: 'rodri', n: 'Rodri', ic: `pl:${MCI[0]},${MCI[1]},16`, rel: ['ucl', 'esp'],
      s: { k: 'Manchester City · Player', bg: true, h: 'Rodri: the Ballon d’Or winner who rarely loses',
        d: 'Scored the only goal of the 2023 Champions League final; won the Ballon d’Or in 2024.',
        b: ['Signed from Atlético Madrid in 2019, Rodri became the pivot of City’s possession game.',
          'His goal against Inter in Istanbul completed the Treble in 2023. He was named player of the tournament as Spain won Euro 2024, and won the Ballon d’Or that autumn.'],
        src: BG, dt: 'Profile', art: ['trophy', MCI[0], '#d8b46a'] } },
    { id: 'guardiola', n: 'Pep Guardiola', ic: 'i:coach', rel: ['mci_history', 'barca'],
      s: { k: 'Manchester City · Manager', bg: true, h: 'Pep Guardiola and the decade that rewired English football',
        d: 'Arrived in 2016; four consecutive league titles from 2020–21 to 2023–24.',
        b: ['Guardiola’s City won the Treble in 2022–23 and became the first club to win four successive top-flight English titles.',
          'Background profile from knowledge to mid-2026; check current status before publication.'],
        src: BG, dt: 'Profile', art: ['stadium', MCI[1], MCI[0]] } },
    { id: 'etihad', n: 'Etihad Stadium', ic: 'i:stadium', rel: ['mci_history'],
      s: { k: 'Manchester City · Stadium', bg: true, h: 'From Commonwealth Games arena to City’s fortress',
        d: 'Built for the 2002 Commonwealth Games; City moved in for the 2003–04 season.',
        b: ['City left Maine Road in 2003 for the stadium in east Manchester.',
          'The ground has since been expanded in stages; current capacity figures will be added from a verified source.'],
        src: BG, dt: 'Profile', art: ['stadium', MCI[0], '#cfe7ff'] } },
    { id: 'mci_results', n: 'Results', ic: 'i:results',
      c: [
        { id: 'r_mci_ars', n: 'City 2–1 Arsenal', ic: club(...ARS, 'ARS'), rel: ['h_match', 'ars'],
          s: { k: 'Result · Simulated', h: 'City 2–1 Arsenal', d: 'Haaland double; late Arsenal pressure.', sc: ['MCI', 2, 'ARS', 1, 'FT'],
            b: ['SIMULATED RESULT for demonstration only.'], src: SIM, dt: D2, art: ['stadium', MCI[0], ARS[0]] } },
        { id: 'r_new_mci', n: 'Newcastle 1–1 City', ic: club(...NEW, 'NEW'), rel: ['new'],
          s: { k: 'Result · Simulated', h: 'Newcastle 1–1 City', d: 'A stoppage-time equaliser at St James’ Park.', sc: ['NEW', 1, 'MCI', 1, 'FT'],
            b: ['SIMULATED RESULT for demonstration only.'], src: SIM, dt: '29 Nov 2026', art: ['stadium', '#ffffff', MCI[0]] } },
        { id: 'r_mci_avl', n: 'City 3–0 Villa', ic: club(...AVL, 'AVL'), rel: ['avl'],
          s: { k: 'Result · Simulated', h: 'City 3–0 Aston Villa', d: 'Foden, Haaland and Doku on target.', sc: ['MCI', 3, 'AVL', 0, 'FT'],
            b: ['SIMULATED RESULT for demonstration only.'], src: SIM, dt: '25 Nov 2026', art: ['stadium', MCI[0], AVL[0]] } }
      ] },
    { id: 'mci_fixtures', n: 'Fixtures', ic: 'i:calendar', rel: ['liv', 'pl_table'],
      s: { k: 'Manchester City · Fixtures', h: 'Next up: Liverpool away, then a European night',
        d: 'Simulated fixture list for the demonstration calendar.',
        b: ['SIMULATED FIXTURES. Sat 6 Dec: Liverpool v Manchester City. Wed 10 Dec: Champions League group stage. Sun 14 Dec: Manchester City v Chelsea.'],
        src: SIM, dt: D, art: ['stadium', LIV[0], MCI[0]] } },
    { id: 'mci_history', n: 'History', ic: 'i:clock', rel: ['etihad', 'guardiola'],
      s: { k: 'Manchester City · History', bg: true, h: 'From St Mark’s West Gorton to 93:20 and beyond',
        d: 'Founded in 1880; Sergio Agüero’s stoppage-time goal in 2012 changed the club’s story.',
        b: ['The club began as St Mark’s (West Gorton) in 1880. League titles came in 1937 and 1968, then a long wait.',
          'Agüero’s winner against QPR in May 2012, timed at 93 minutes 20 seconds, delivered the first title of the modern era. The Treble followed in 2023.'],
        src: BG, dt: 'Profile', art: ['trophy', MCI[0], MCI[1]] } }
  ]
};

const pclub = (id, n, col, code, star, starIc, story, hist) => ({
  id, n, ic: club(...col, code), s: story,
  c: [ { id: id + '_star', n: star, ic: starIc, s: { ...story, h: story.starH, d: story.starD, b: story.starB, bg: true, src: BG, dt: 'Profile' } },
       { id: id + '_hist', n: 'History', ic: 'i:clock', s: { k: n + ' · History', bg: true, h: hist[0], d: hist[1], b: [hist[2]], src: BG, dt: 'Profile', art: ['trophy', col[0], col[1]] } },
       { id: id + '_news', n: 'Latest', ic: 'i:front', s: { ...story, sc: undefined } } ]
});

const PL = {
  id: 'premier', n: 'Premier League', ic: 'cr:#3d195b,#ffffff,PL',
  s: CITY.s,
  c: [CITY,
    pclub('ars', 'Arsenal', ARS, 'ARS', 'Bukayo Saka', `pl:${ARS[0]},#ffffff,7`,
      { k: 'Premier League · Arsenal', h: 'Arsenal regroup after Etihad defeat with Spurs next', d: 'Simulated build-up to the north London derby.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D, art: ['stadium', ARS[0], '#ffffff'],
        starH: 'Bukayo Saka: Hale End’s right-winger', starD: 'An academy graduate who became Arsenal’s creative reference point.',
        starB: ['Saka came through Arsenal’s Hale End academy and has been a fixture for club and England on the right flank.'] },
      ['The Invincibles and the long climb back', 'Unbeaten through the 2003–04 league season.', 'Arsène Wenger’s side went 38 league games without defeat in 2003–04, a record unmatched in the Premier League era.']),
    pclub('liv', 'Liverpool', LIV, 'LIV', 'Mohamed Salah', `pl:${LIV[0]},#ffffff,11`,
      { k: 'Premier League · Liverpool', h: 'Anfield readies for City in a game with title weight', d: 'Simulated preview.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D, art: ['stadium', LIV[0], LIV[1]],
        starH: 'Mohamed Salah: Anfield’s record breaker', starD: 'Signed from Roma in 2017; a central figure in two league titles.',
        starB: ['Salah has been Liverpool’s leading scorer across most seasons since 2017 and was central to the 2019–20 and 2024–25 titles.'] },
      ['Champions under Arne Slot in 2024–25', 'A twentieth English title in Slot’s first season.', 'Liverpool won the 2024–25 Premier League in Arne Slot’s debut season, equalling Manchester United’s 20 top-flight titles.']),
    pclub('che', 'Chelsea', CHE, 'CHE', 'Cole Palmer', `pl:${CHE[0]},#ffffff,10`,
      { k: 'Premier League · Chelsea', h: 'Chelsea’s young core tested by a crowded December', d: 'Simulated analysis.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', CHE[0], '#ffffff'],
        starH: 'Cole Palmer: the calm in Chelsea’s storm', starD: 'Joined from Manchester City in 2023 and became Chelsea’s attacking focus.',
        starB: ['Palmer moved across from City in 2023 and quickly became Chelsea’s chief creator and penalty taker.'] },
      ['Club World Cup winners in 2025', 'Beat Paris Saint-Germain 3–0 in New Jersey.', 'Chelsea won the expanded 2025 FIFA Club World Cup in the United States.']),
    pclub('mun', 'Manchester United', MUN, 'MUN', 'Bruno Fernandes', `pl:${MUN[0]},#ffffff,8`,
      { k: 'Premier League · Manchester United', h: 'United search for consistency at Old Trafford', d: 'Simulated analysis.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', MUN[0], MUN[1]],
        starH: 'Bruno Fernandes: United’s captain and creator', starD: 'Signed from Sporting CP in January 2020.',
        starB: ['Fernandes has led United’s chance creation since arriving from Lisbon and captains the side.'] },
      ['Twenty league titles and the Treble of 1999', 'The Ferguson era defined the early Premier League.', 'Under Sir Alex Ferguson, United won 13 Premier League titles and the 1999 Treble.']),
    pclub('tot', 'Tottenham', TOT, 'TOT', 'James Maddison', `pl:#132257,#ffffff,10`,
      { k: 'Premier League · Tottenham', h: 'Spurs prepare for the north London derby', d: 'Simulated preview.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D, art: ['stadium', '#ffffff', TOT[1]],
        starH: 'James Maddison: Spurs’ playmaker', starD: 'Joined from Leicester City in 2023.',
        starB: ['Maddison arrived from Leicester in 2023 to run Tottenham’s attacking play.'] },
      ['Europa League winners in Bilbao, 2025', 'A first major trophy since 2008.', 'Tottenham beat Manchester United 1–0 in the 2025 Europa League final.']),
    pclub('new', 'Newcastle United', NEW, 'NEW', 'Bruno Guimarães', `pl:#241F20,#ffffff,39`,
      { k: 'Premier League · Newcastle', h: 'St James’ Park keeps its winter edge', d: 'Simulated analysis.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', '#ffffff', '#241F20'],
        starH: 'Bruno Guimarães: Newcastle’s engine', starD: 'Signed from Lyon in January 2022.',
        starB: ['Guimarães became the heartbeat of Newcastle’s midfield after arriving from Lyon.'] },
      ['Carabao Cup 2025: the wait ends', 'First major domestic trophy since 1955.', 'Newcastle beat Liverpool 2–1 at Wembley in March 2025.']),
    pclub('avl', 'Aston Villa', AVL, 'AVL', 'Ollie Watkins', `pl:${AVL[0]},${AVL[1]},11`,
      { k: 'Premier League · Aston Villa', h: 'Villa reset after a heavy night in Manchester', d: 'Simulated analysis.',
        b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: '26 Nov 2026', art: ['stadium', AVL[0], AVL[1]],
        starH: 'Ollie Watkins: Villa’s reliable No. 11', starD: 'Signed from Brentford in 2020.',
        starB: ['Watkins has been Villa’s leading striker since moving from Brentford.'] },
      ['European champions in 1982', 'Beat Bayern Munich in Rotterdam.', 'Aston Villa won the European Cup in 1982 with a 1–0 win over Bayern Munich.']),
    { id: 'pl_table', n: 'Table', ic: 'i:table', rel: ['mci', 'ars', 'liv'],
      s: { k: 'Premier League · Table', h: 'Three points cover the top three going into December',
        d: 'City 34 · Arsenal 33 · Liverpool 31 (simulated, after 14 games).',
        b: ['SIMULATED TABLE. 1 Manchester City 34 pts · 2 Arsenal 33 · 3 Liverpool 31 · 4 Chelsea 27 · 5 Aston Villa 25 · 6 Newcastle 24.', 'A live table will replace this once a licensed data feed is connected.'],
        src: SIM, dt: D, art: ['stadium', '#3d195b', MCI[0]] } },
    { id: 'pl_golden', n: 'Golden Boot', ic: 'i:goal', rel: ['haaland', 'h_goals'],
      s: { k: 'Premier League · Scorers', h: 'Haaland leads the Golden Boot race again', d: 'Haaland 15 · Salah 11 · Watkins 9 (simulated).',
        b: ['SIMULATED STANDINGS for demonstration only.'], src: SIM, dt: D, art: ['net', MCI[0], '#d8b46a'] } }
  ]
};
// story id used by front page / related links
PL.c.push({ id: 'pl_mci_ars', n: 'Match of the week', ic: 'i:results', rel: ['mci', 'ars', 'haaland'],
  s: { ...CITY.s, k: 'Premier League · Match of the week' } });

const league = (id, n, code, col, story, clubs, extra = []) => ({ id, n, ic: `cr:${col[0]},${col[1]},${code}`, s: story,
  c: clubs.map(([cid, cn, cc, ccode, line, artc]) => ({ id: cid, n: cn, ic: club(...cc, ccode),
    s: { k: n + ' · ' + cn, bg: true, h: line[0], d: line[1], b: [line[2]], src: BG, dt: 'Profile', art: ['stadium', ...(artc || cc)] } })).concat(extra) });

const UCL = league('ucl', 'Champions League', 'UCL', ['#0b1b4d', '#ffffff'],
  { k: 'Champions League', h: 'Group-stage nights decide who reaches the knockouts', d: 'Simulated round-up of the latest matchday.',
    b: ['SIMULATED STORY for demonstration.', 'Background: Paris Saint-Germain won the 2024–25 final 5–0 against Inter in Munich.'], src: SIM, dt: D, art: ['stadium', '#2a4bd7', '#ffffff'] },
  [['psg', 'Paris Saint-Germain', ['#004170', '#DA291C'], 'PSG', ['PSG: European champions in 2025', 'A 5–0 final win over Inter in Munich.', 'Paris Saint-Germain won their first Champions League in 2025.']],
   ['rma', 'Real Madrid', ['#FFFFFF', '#FEBE10'], 'RMA', ['Real Madrid and the European habit', 'Record European champions.', 'Real Madrid hold the record for European Cup and Champions League titles.'], ['#ffffff', '#FEBE10']],
   ['barca', 'Barcelona', ['#A50044', '#004D98'], 'BAR', ['Barcelona’s new generation', 'Lamine Yamal leads a young core.', 'Barcelona won La Liga in 2024–25 under Hansi Flick.']],
   ['bay', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'FCB', ['Bayern and Harry Kane', 'Kane’s first major trophy arrived in 2025.', 'Bayern won the 2024–25 Bundesliga with Harry Kane leading the line.']]]);
const LALIGA = league('laliga', 'La Liga', 'LL', ['#ee8707', '#ffffff'],
  { k: 'La Liga', h: 'Madrid and Barcelona trade blows at the top', d: 'Simulated round-up.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', '#ee8707', '#A50044'] },
  [['rma2', 'Real Madrid', ['#FFFFFF', '#FEBE10'], 'RMA', ['Mbappé at the Bernabéu', 'Joined from PSG in 2024.', 'Kylian Mbappé signed for Real Madrid in summer 2024.'], ['#ffffff', '#FEBE10']],
   ['barca2', 'Barcelona', ['#A50044', '#004D98'], 'BAR', ['Lamine Yamal', 'La Masia’s brightest product in a generation.', 'Yamal was a European champion with Spain at 17 in 2024.']],
   ['atm', 'Atlético Madrid', ['#CB3524', '#FFFFFF'], 'ATM', ['Simeone’s Atlético', 'Diego Simeone has managed the club since 2011.', 'Atlético won La Liga in 2014 and 2021 under Simeone.']]]);
const BUNDES = league('bundesliga', 'Bundesliga', 'BL', ['#d20515', '#ffffff'],
  { k: 'Bundesliga', h: 'Bayern stretch clear as Dortmund chase', d: 'Simulated round-up.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', '#DC052D', '#FDE100'] },
  [['bay2', 'Bayern Munich', ['#DC052D', '#FFFFFF'], 'FCB', ['Bayern’s title machine', 'Champions again in 2024–25.', 'Bayern reclaimed the title in 2024–25 after Leverkusen’s unbeaten 2023–24.']],
   ['bvb', 'Borussia Dortmund', ['#FDE100', '#000000'], 'BVB', ['Dortmund and the Yellow Wall', 'Where Haaland scored 86 in 89.', 'Dortmund’s Südtribüne is Europe’s largest standing terrace.']],
   ['b04', 'Bayer Leverkusen', ['#E32221', '#000000'], 'B04', ['Leverkusen’s unbeaten season', '2023–24: champions without a league defeat.', 'Leverkusen won their first Bundesliga title unbeaten under Xabi Alonso.']]]);
const SERIEA = league('seriea', 'Serie A', 'SA', ['#0a8f5a', '#ffffff'],
  { k: 'Serie A', h: 'Napoli, Inter and Juventus in a tight winter race', d: 'Simulated round-up.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', '#12A0D7', '#0068A8'] },
  [['nap', 'Napoli', ['#12A0D7', '#FFFFFF'], 'NAP', ['Napoli, champions in 2025', 'A fourth Scudetto under Antonio Conte.', 'Napoli won Serie A in 2024–25.']],
   ['inter', 'Inter', ['#0068A8', '#000000'], 'INT', ['Inter’s European runs', 'Finalists in 2023 and 2025.', 'Inter reached two Champions League finals in three seasons.']],
   ['juv', 'Juventus', ['#FFFFFF', '#000000'], 'JUV', ['Juventus rebuild', 'Italy’s most decorated club.', 'Juventus hold the record for Serie A titles.'], ['#ffffff', '#555555']]]);
const LIGUE1 = league('ligue1', 'Ligue 1', 'L1', ['#091c3e', '#dae025'],
  { k: 'Ligue 1', h: 'PSG set the pace as Marseille give chase', d: 'Simulated round-up.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', '#004170', '#2FAEE0'] },
  [['psg2', 'Paris Saint-Germain', ['#004170', '#DA291C'], 'PSG', ['PSG at home', 'Domestic dominance and a European crown.', 'PSG have dominated Ligue 1 across the last decade.']],
   ['om', 'Marseille', ['#2FAEE0', '#FFFFFF'], 'OM', ['Marseille and the Vélodrome', 'The only French club to win the Champions League before 2025.', 'Marseille won the European Cup in 1993.']]]);
const MLS = league('mls', 'MLS', 'MLS', ['#001f5b', '#ffffff'],
  { k: 'MLS', h: 'MLS Cup final set after a dramatic conference final weekend', d: 'Simulated round-up.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D2, art: ['stadium', '#F7B5CD', '#000000'] },
  [['mia', 'Inter Miami', ['#F7B5CD', '#231F20'], 'MIA', ['Messi in Miami', 'Lionel Messi joined in 2023.', 'Inter Miami won the 2023 Leagues Cup soon after Messi arrived.']],
   ['lafc', 'LAFC', ['#000000', '#C39E6D'], 'LAFC', ['Son Heung-min joins LAFC', 'Arrived from Tottenham in summer 2025.', 'Son left Tottenham after a decade to sign for LAFC in 2025.'], ['#C39E6D', '#000000']],
   ['lag', 'LA Galaxy', ['#00245D', '#FFD200'], 'LAG', ['Galaxy, MLS Cup 2024 champions', 'A record sixth MLS Cup.', 'LA Galaxy won MLS Cup in December 2024.']]]);

const flag = f => 'fl:' + f;
const INTL = { id: 'intl', n: 'International', ic: 'i:globe',
  s: { k: 'International football', h: 'After the 48-team World Cup: what changed', d: 'Simulated analysis. Tournament results are not shown until verified.',
    b: ['SIMULATED STORY. The 2026 World Cup was hosted by the United States, Canada and Mexico with 48 teams for the first time.', 'Verified results and reporting will be connected before publication.'], src: SIM, dt: D1, art: ['stadium', '#1b4d9b', '#d8b46a'] },
  c: [
    { id: 'intl_wc', n: 'World Cup 2026', ic: 'i:trophy', rel: ['usa', 'nor', 'arg'],
      s: { k: 'International · World Cup', bg: true, h: 'World Cup 2026: three hosts, 48 teams, 104 matches', d: 'The final was staged at MetLife Stadium, New Jersey.',
        b: ['Background profile. Results are intentionally omitted until linked to verified sources.'], src: BG, dt: 'Profile', art: ['trophy', '#d8b46a', '#1b4d9b'] } },
    { id: 'nor', n: 'Norway', ic: flag('nor'), rel: ['h_norway', 'haaland'],
      s: { k: 'International · Norway', bg: true, h: 'Norway: Haaland, Ødegaard and a return to the big stage', d: 'Norway’s first men’s World Cup since 1998.',
        b: ['Background profile written from knowledge to mid-2026.'], src: BG, dt: 'Profile', art: ['stadium', '#BA0C2F', '#00205B'] } },
    { id: 'eng', n: 'England', ic: flag('eng'), rel: ['foden', 'wom_eng'],
      s: { k: 'International · England', bg: true, h: 'England after Southgate', d: 'Thomas Tuchel took charge in January 2025.',
        b: ['Background profile written from knowledge to mid-2026.'], src: BG, dt: 'Profile', art: ['stadium', '#ffffff', '#CF081F'] } },
    { id: 'esp', n: 'Spain', ic: flag('esp'), rel: ['rodri', 'barca2'],
      s: { k: 'International · Spain', bg: true, h: 'Spain, champions of Europe in 2024', d: 'Beat England 2–1 in the Berlin final.',
        b: ['Background profile written from knowledge to mid-2026.'], src: BG, dt: 'Profile', art: ['stadium', '#AA151B', '#F1BF00'] } },
    { id: 'arg', n: 'Argentina', ic: flag('arg'), rel: ['mia'],
      s: { k: 'International · Argentina', bg: true, h: 'Argentina: world champions of 2022', d: 'Won the Qatar final on penalties against France.',
        b: ['Background profile written from knowledge to mid-2026.'], src: BG, dt: 'Profile', art: ['stadium', '#75AADB', '#ffffff'] } },
    { id: 'usa', n: 'United States', ic: flag('usa'), rel: ['intl_wc', 'mls'],
      s: { k: 'International · USA', bg: true, h: 'The USMNT and a home World Cup', d: 'Co-hosts in 2026.',
        b: ['Background profile written from knowledge to mid-2026.'], src: BG, dt: 'Profile', art: ['stadium', '#0A3161', '#B31942'] } }
  ] };

const WOMEN = { id: 'womens', n: 'Women’s football', ic: 'cr:#5b2a86,#ffffff,W',
  s: { k: 'Women’s football', h: 'WSL title race tightens before the winter break', d: 'Simulated round-up.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D1, art: ['stadium', '#5b2a86', '#e6c3ff'] },
  c: [
    { id: 'wom_eng', n: 'England Lionesses', ic: flag('eng'), rel: ['eng'],
      s: { k: 'Women’s football · England', bg: true, h: 'Lionesses retain the European title in 2025', d: 'Beat Spain on penalties in Basel.', b: ['Background profile.'], src: BG, dt: 'Profile', art: ['trophy', '#ffffff', '#CF081F'] } },
    { id: 'wom_ars', n: 'Arsenal Women', ic: club(...ARS, 'ARS'), rel: ['ars'],
      s: { k: 'Women’s football · Arsenal', bg: true, h: 'Arsenal, European champions in 2025', d: 'Beat Barcelona 1–0 in Lisbon.', b: ['Background profile.'], src: BG, dt: 'Profile', art: ['stadium', ARS[0], '#ffffff'] } },
    { id: 'wom_che', n: 'Chelsea Women', ic: club(...CHE, 'CHE'), rel: ['che'],
      s: { k: 'Women’s football · Chelsea', bg: true, h: 'Chelsea’s domestic treble of 2024–25', d: 'WSL, FA Cup and League Cup.', b: ['Background profile.'], src: BG, dt: 'Profile', art: ['stadium', CHE[0], '#ffffff'] } }
  ] };

const TRANSFERS = { id: 'transfers', n: 'Transfers', ic: 'i:swap',
  s: { k: 'Transfers', h: 'January window watch: the positions clubs need to fill', d: 'Simulated outlook; no real transfer claims.', b: ['SIMULATED STORY. No real player is linked to any move in this demonstration.'], src: SIM, dt: D4, art: ['city', '#d8b46a', '#1c3b2b'] },
  c: [
    { id: 'tr_record', n: 'Record fees', ic: 'i:star', rel: ['liv', 'ars'],
      s: { k: 'Transfers · Records', bg: true, h: 'British record fees of 2025', d: 'Liverpool’s summer spending reset the scale.', b: ['Background profile. Liverpool signed Florian Wirtz from Leverkusen and Alexander Isak from Newcastle in 2025.'], src: BG, dt: 'Profile', art: ['market', '#d8b46a', LIV[0]] } },
    { id: 'tr_rumour', n: 'Window watch', ic: 'i:swap',
      s: { k: 'Transfers · Simulated', h: 'Which clubs need a striker in January?', d: 'A simulated needs analysis without named targets.', b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D4, art: ['city', '#d8b46a', '#0d2a1d'] } }
  ] };

const FOOTBALL = { id: 'football', n: 'Football', ic: 'i:ball',
  s: { ...CITY.s, k: 'Football · Featured' },
  c: [PL, UCL, LALIGA, BUNDES, SERIEA, LIGUE1, MLS, INTL, WOMEN, TRANSFERS] };
// note for Haaland related link to Salzburg (not a full node)
FOOTBALL.c.push({ id: 'rbs_note', n: 'Austria', ic: club('#ffffff', '#d0103a', 'RBS'),
  s: { k: 'Football · Austria', bg: true, h: 'Salzburg, Europe’s finishing school', d: 'Haaland, Mané and Szoboszlai all passed through.', b: ['Background profile.'], src: BG, dt: 'Profile', art: ['stadium', '#d0103a', '#ffffff'] } });

const light = (id, n, ic, art, items) => ({ id, n, ic, light: true,
  s: { k: n + ' · Lightly populated', h: items[0][1], d: items[0][2], b: ['SIMULATED STORY. This section is lightly populated in v0.1; football is the deep demonstration.'], src: SIM, dt: D, art },
  c: items.map(([iid, h, d, nm, iic]) => ({ id: iid, n: nm, ic: iic, s: { k: n + ' · Simulated', h, d, b: ['SIMULATED STORY for demonstration.'], src: SIM, dt: D, art } })) });

const SPORTS = { id: 'sports', n: 'Sports', ic: 'i:trophy', s: { ...CITY.s, k: 'Sports · Featured' },
  c: [FOOTBALL,
    light('basketball', 'Basketball', 'i:basketball', ['court', '#c9622b', '#1d428a'], [
      ['bb1', 'December schedule squeezes contenders', 'Simulated look at the NBA calendar.', 'NBA', 'i:basketball'],
      ['bb2', 'College hoops: early-season upsets', 'Simulated round-up.', 'College', 'i:basketball'],
      ['bb3', 'WNBA off-season moves', 'Simulated round-up.', 'WNBA', 'i:basketball']]),
    light('tennis', 'Tennis', 'i:tennis', ['clay', '#c8643a', '#2a6b3a'], [
      ['tn1', 'Off-season training blocks begin', 'Simulated preview of January.', 'Tours', 'i:tennis'],
      ['tn2', 'Australian Open seeding picture', 'Simulated outlook.', 'Majors', 'i:trophy']]),
    light('motorsport', 'Motorsport', 'i:flagck', ['track', '#e10600', '#ffffff'], [
      ['mo1', 'Season review: the races that decided it', 'Simulated review.', 'Formula 1', 'i:flagck'],
      ['mo2', 'Winter testing calendar', 'Simulated outlook.', 'Testing', 'i:calendar']])
  ] };

/* ---------- other newspaper sections (simulated, shallower) ---------- */
const sec = (id, n, ic, art, items) => ({ id, n, ic,
  s: { k: n, h: items[0][1], d: items[0][2], b: [items[0][3] || 'SIMULATED STORY for demonstration.'], src: SIM, dt: D, art: items[0][5] || art },
  c: items.map(([iid, h, d, body, iic, iart]) => ({ id: iid, n: h, ic: iic,
    s: { k: n + ' · Simulated', h, d, b: ['SIMULATED STORY. ' + (body || 'Invented for prototype demonstration.')], src: SIM, dt: D, art: iart || art } })) });

const WORLD = sec('world', 'World', 'i:globe', ['city', '#4aa3c8', '#d9a441'], [
  ['world_1', 'Coastal cities trial floating flood barriers', 'Simulated: engineers test modular defences ahead of winter storms.', 'Invented to demonstrate a world-news lead.', 'i:globe', ['nature', '#4aa3c8', '#e6d3a3']],
  ['world_2', 'Summit agrees a timetable on shipping emissions', 'Simulated diplomatic story.', '', 'i:globe'],
  ['world_3', 'Rail link reopens across a mountain border', 'Simulated infrastructure story.', '', 'i:train', ['nature', '#7aa0c8', '#d9a441']],
  ['world_4', 'Record harvest eases regional grain prices', 'Simulated economy story.', '', 'i:leaf', ['nature', '#c9a441', '#4a7a3a']]]);
const BUSINESS = sec('business', 'Business', 'i:chart', ['market', '#3ccf91', '#d8b46a'], [
  ['biz_1', 'Markets close the week higher on rate hopes', 'Simulated market wrap; no real index levels.', '', 'i:chart'],
  ['biz_2', 'Small retailers bet on repair services', 'Simulated feature.', '', 'i:building', ['city', '#d8b46a', '#3ccf91']],
  ['biz_3', 'Shipping costs ease into the holidays', 'Simulated logistics story.', '', 'i:chart'],
  ['biz_4', 'Four-day week pilots report results', 'Simulated workplace story.', '', 'i:building', ['city', '#3ccf91', '#9ad1ff']]]);
const TECH = sec('tech', 'Technology', 'i:chip', ['tech', '#5ad1ff', '#9b7bff'], [
  ['tech_1', 'Phones with week-long batteries move closer', 'Simulated: a new cell chemistry leaves the lab.', '', 'i:bolt'],
  ['tech_2', 'Open-source maps get a 3D upgrade', 'Simulated software story.', '', 'i:chip'],
  ['tech_3', 'Quiet drones for city deliveries', 'Simulated trial report.', '', 'i:chip', ['city', '#5ad1ff', '#9b7bff']]]);
const SCIENCE = sec('science', 'Science', 'i:atom', ['science', '#8a6bff', '#5ad1ff'], [
  ['sci_1', 'Telescope maps a stellar nursery in new detail', 'Simulated astronomy story.', '', 'i:atom'],
  ['sci_2', 'Deep-sea survey logs unfamiliar species', 'Simulated ocean science.', '', 'i:leaf', ['nature', '#1f6f8b', '#9fe3d1']],
  ['sci_3', 'Ancient forest found beneath a glacier', 'Simulated discovery.', '', 'i:leaf', ['nature', '#9fd3a6', '#e6f0ff']]]);
const ENT = sec('entertainment', 'Entertainment', 'i:film', ['stage', '#ff5d8f', '#ffd36b'], [
  ['ent_1', 'Winter festival line-ups announced', 'Simulated: three nights, two stages.', '', 'i:music'],
  ['ent_2', 'Streaming charts: the holiday season', 'Simulated chart round-up.', '', 'i:film'],
  ['ent_3', 'Independent cinema attendance rises', 'Simulated industry story.', '', 'i:film', ['stage', '#ffd36b', '#ff5d8f']]]);
const CULTURE = sec('culture', 'Arts & Culture', 'i:palette', ['stage', '#d8b46a', '#9b2d3a'], [
  ['cul_1', 'A museum reopens its Renaissance galleries', 'Simulated exhibition story.', '', 'i:palette'],
  ['cul_2', 'Translated novels top winter reading lists', 'Simulated books story.', '', 'i:book'],
  ['cul_3', 'Street murals map a neighbourhood’s history', 'Simulated arts story.', '', 'i:palette', ['city', '#d8b46a', '#ff7a59']]]);

/* ---------- editions (geographic) ---------- */
const EDITIONS = [
  { id: 'world', name: 'World', path: 'World' },
  { id: 'nyc', name: 'New York', path: 'North America › United States › New York', nat: 'United States', loc: 'New York', ac: ['#9ad1ff', '#d9a441'] },
  { id: 'sd', name: 'San Diego', path: 'North America › United States › California › San Diego', nat: 'United States', loc: 'San Diego', ac: ['#ffb36b', '#4aa3c8'] },
  { id: 'ldn', name: 'London', path: 'Europe › United Kingdom › London', nat: 'United Kingdom', loc: 'London', ac: ['#c8d6e5', '#d9a441'] },
  { id: 'mad', name: 'Madrid', path: 'Europe › Spain › Madrid', nat: 'Spain', loc: 'Madrid', ac: ['#ffcf6b', '#AA151B'] }
];
const edNodes = {};
EDITIONS.forEach(e => {
  if (!e.nat) {
    edNodes[e.id] = {
      nat: { id: 'nat_world', n: 'National', ic: 'i:flag', empty: 'Choose a country edition (top left) to fill National news.' },
      loc: { id: 'loc_world', n: 'Local', ic: 'i:pin', empty: 'Choose a city edition (top left) to fill Local news.' } };
    return;
  }
  edNodes[e.id] = {
    nat: sec('nat_' + e.id, e.nat, 'i:flag', ['city', ...e.ac], [
      ['nat_' + e.id + '_1', 'Winter budget debate opens in parliament', 'Simulated ' + e.nat + ' politics story.', '', 'i:flag'],
      ['nat_' + e.id + '_2', 'Rail fares frozen for the new year', 'Simulated transport story.', '', 'i:train'],
      ['nat_' + e.id + '_3', 'Flu season arrives early, clinics prepare', 'Simulated public-health story.', '', 'i:flag']]),
    loc: sec('loc_' + e.id, e.loc, 'i:pin', ['city', e.ac[1], e.ac[0]], [
      ['loc_' + e.id + '_1', e.loc + ' waterfront park opens new section', 'Simulated local story.', '', 'i:pin'],
      ['loc_' + e.id + '_2', 'Late-night buses extended through January', 'Simulated transit story.', '', 'i:train'],
      ['loc_' + e.id + '_3', 'Cold snap: weekend forecast', 'Simulated weather story.', '', 'i:cloud'],
      ['loc_' + e.id + '_4', 'Neighbourhood food market returns', 'Simulated community story.', '', 'i:house']])
  };
  edNodes[e.id].nat.n = 'National · ' + e.nat; edNodes[e.id].loc.n = 'Local · ' + e.loc;
});

const FRONT = { id: 'front', n: 'Front Page', ic: 'i:front',
  c: [{ id: 'fp1', ref: 'pl_mci_ars' }, { id: 'fp2', ref: 'world_1' }, { id: 'fp3', ref: 'sci_1' }, { id: 'fp4', ref: 'biz_1' }, { id: 'fp5', ref: 'tech_1' }, { id: 'fp6', ref: 'h_goals' }] };

const ROOT = { id: 'root', n: 'NewsSpin', ic: 'i:front', s: CITY.s,
  fixed: [FRONT, WORLD, 'NAT', 'LOC', BUSINESS, TECH, SCIENCE, SPORTS, ENT, CULTURE] };

window.NS_CONTENT = { ROOT, EDITIONS, edNodes, all: [FRONT, WORLD, BUSINESS, TECH, SCIENCE, SPORTS, ENT, CULTURE] };
