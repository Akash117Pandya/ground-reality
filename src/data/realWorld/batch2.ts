import type { RawRealIssue } from './schema'

/** Batch 2: Uttar Pradesh, Uttarakhand, Himachal Pradesh, Haryana, Punjab. */
export const batch2: RawRealIssue[] = [
  // Uttar Pradesh
  {
    id: 'IND-UP-001', state: 'Uttar Pradesh', district: 'Fatehpur, Kanpur Dehat, Kanpur Nagar',
    title: 'Hexavalent chromium contamination of groundwater',
    category: 'Water Supply', description:
      'State data show chromium contamination in about a dozen areas, with blood samples indicating 73-96% of residents above permissible levels.',
    severity: 'Critical', published: '2026-08-17', updated: '2026-10-16', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/uttar-pradesh/contaminated-groundwater-in-uttar-pradesh-poses-health-risks/article71322801.ece',
    evidence: 'Government report on contamination and a follow-up on tribunal notices to 14 authorities.',
    precision: 'District',
  },
  {
    id: 'IND-UP-002', state: 'Uttar Pradesh', district: 'Prayagraj',
    title: 'Ganga and Yamuna water quality deteriorated during Mahakumbh 2025',
    category: 'Pollution', description:
      'A study found water quality index values rose sharply for the Ganga, Yamuna and Sangam during Mahakumbh activities, raising pollution control questions.',
    severity: 'High', published: '2026-12-05', updated: '2026-12-06', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/mahakumbh-activities-in-2025-caused-dip-in-water-quality-in-prayagraj/article71780488.ece',
    evidence: 'Before-and-after water quality index values at three monitoring points.',
    precision: 'District',
  },
  {
    id: 'IND-UP-003', state: 'Uttar Pradesh', district: 'Unnao', locality: 'Bashirat Ganj interchange',
    title: 'Ganga Expressway interchange waterlogged after heavy rain',
    category: 'Flooding', description:
      'A 50-metre stretch of an interchange connecting the expressway with NH-27 was submerged; the authority blamed a transmission line for the height constraint.',
    severity: 'Medium', published: '2026-09-28', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/lucknow/ganga-expressway-toll-booth-waterlogging-upeida-constraint-10896436',
    evidence: 'Report on the waterlogged stretch, the stated cause and the pending permanent remedy.',
    precision: 'Locality',
  },
  {
    id: 'IND-UP-004', state: 'Uttar Pradesh', district: 'Lucknow',
    title: 'Signal failures undermine Lucknow smart traffic system',
    category: 'Traffic', description:
      'A field check found signals non-functional or blinking at several crossings despite a Rs 109-crore smart traffic control investment.',
    severity: 'High', published: '2026-10-20', source: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/cities/lucknow-news/signal-glitches-undermine-lko-s-109-crore-smart-traffic-system-101792437803310.html',
    evidence: 'Named crossings where signals were dead or blinking despite the investment.',
    precision: 'City',
  },
  {
    id: 'IND-UP-005', state: 'Uttar Pradesh', district: 'Lucknow, Unnao, Hamirpur, Kannauj, Fatehpur',
    title: 'Students protest teacher shortages and poor facilities in residential schools',
    category: 'Education', description:
      'Over a month, students protested teacher shortages, poor food, drinking water and cleanliness, prompting inspections of all 103 Sarvodaya residential schools.',
    severity: 'High', published: '2026-08-20', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/lucknow/from-lucknow-to-kannauj-how-ups-gen-alpha-is-making-school-complaints-public-10840978',
    evidence: 'Documents six protests across five districts and the departmental inspection order.',
    precision: 'District',
  },
  {
    id: 'IND-UP-006', state: 'Uttar Pradesh', district: null,
    title: 'Rural public toilets owe Rs 363 crore in electricity dues',
    category: 'Sanitation', description:
      'Panchayati Raj-run rural public toilets hold Rs 363 crore in power dues, up Rs 27.68 crore in one quarter, threatening sanitation assets.',
    severity: 'Medium', published: '2026-11-12', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/lucknow/power-guzzling-rural-public-toilets-in-up-sit-on-rs-363-cr-in-electricity-dues/articleshow/135781768.cms',
    evidence: 'Utility data on outstanding dues and the quarterly increase.',
    precision: 'State',
  },
  {
    id: 'IND-UP-007', state: 'Uttar Pradesh', district: 'Meerut', locality: 'Uldepur',
    title: 'Supreme Court orders demolition of 17 unauthorised colonies',
    category: 'Housing', description:
      'The court directed demolition of 17 unauthorised colonies in Uldepur and said illegal construction must be removed across similar areas in the State.',
    severity: 'High', published: '2026-12-09', event: '2026-12-09', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/many-meerut-cities-in-up-will-ensure-all-illegal-constructions-are-demolished-sc/article71795977.ece',
    evidence: 'Records the order for demolition and the court’s remarks on illegal construction.',
    precision: 'Locality',
  },
  {
    id: 'IND-UP-008', state: 'Uttar Pradesh', district: 'Lucknow', locality: 'Gomti Nagar',
    title: 'Construction waste piles up on Lucknow roads despite clean-air claims',
    category: 'Waste Management', description:
      'Field visits found construction and demolition waste along roadsides, including a roughly 900-metre stretch near Vibhuti Khand police station.',
    severity: 'Medium', published: '2026-09-14', source: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/cities/lucknow-news/lucknows-clean-air-crown-meets-a-messy-reality-on-its-roads-101789323228775.html',
    evidence: 'Ground report identifying stretches with dumped construction waste and road dust.',
    precision: 'City',
  },
  {
    id: 'IND-UP-009', state: 'Uttar Pradesh', district: 'Lucknow', locality: 'Hazratganj, Rajajipuram',
    title: 'Overcrowded school vans still ply despite a safety campaign',
    category: 'Public Safety', description:
      'Despite 144 unfit school vehicles found, 107 challaned and 17 seized in a campaign, vans were still carrying children beyond permitted capacity.',
    severity: 'High', published: '2026-09-01', source: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/cities/lucknow-news/ferrying-school-kids-overcrowded-school-vans-still-ply-on-lucknow-roads-101788204162290.html',
    evidence: 'Enforcement data from the campaign and observed overloading near schools.',
    precision: 'City',
  },
  {
    id: 'IND-UP-010', state: 'Uttar Pradesh', district: 'Varanasi',
    title: 'Sewerage project leaves excavated roads unrestored',
    category: 'Sanitation', description:
      'A review of the Rs 2,161 crore sewerage and water project ordered road restoration after digging, with residents of 22 wards affected and about 40% water loss reported.',
    severity: 'High', published: '2026-11-30', event: '2026-11-28', updated: '2026-12-01', source: 'Dalimss News',
    url: 'https://dalimss.news/articles/varanasi-22-ward-sewer-workers-road-repair-nov28-2026',
    evidence: 'Review meeting directions on the sewer project, road restoration and reported water losses.',
    precision: 'City', confidence: 'Medium',
  },

  // Uttarakhand
  {
    id: 'IND-UK-001', state: 'Uttarakhand', district: 'Dehradun', locality: 'Maldevta',
    title: 'Villages still face erratic water a year after disaster damaged pipelines',
    category: 'Water Supply', description:
      'A year after landslides damaged the main pipeline, at least seven villages near Maldevta still face erratic supply and depend on public points and springs.',
    severity: 'High', published: '2026-10-06', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/dehradun/year-after-deluge-maldevta-villages-still-face-water-woes/articleshow/134747070.cms',
    evidence: 'Report on continued erratic supply after pipeline damage in the 2025 disaster.',
    precision: 'Locality',
  },
  {
    id: 'IND-UK-002', state: 'Uttarakhand', district: 'Uttarkashi', locality: 'Kafnaul',
    title: 'Rs 5.4 crore water project stalled two years over forest clearance',
    category: 'Rural Infrastructure', description:
      'A drinking water scheme for Kafnaul has been stalled for two years pending forest clearance, leaving about 350 families short of water.',
    severity: 'High', published: '2026-09-22', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/dehradun/350-families-suffer-as-water-project-remains-stalled-for-2-yrs/articleshow/134417183.cms',
    evidence: 'Report on the stalled scheme, affected families and unused material at the site.',
    precision: 'Locality',
  },
  {
    id: 'IND-UK-003', state: 'Uttarakhand', district: 'Rudraprayag', locality: 'Kedarnath',
    title: 'Kedarnath generated 50.30 tonnes of waste in five months',
    category: 'Waste Management', description:
      'Kedarnath generated 50.30 metric tonnes of waste from April to August 2026, more than two and a half times the previous full season.',
    severity: 'High', published: '2026-09-25', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/uttarakhand/kedarnath-generates-5030-tonnes-of-waste-in-5-months-25-times-more-than-last-year/article71507227.ece',
    evidence: 'RTI-based municipal data comparing five months with earlier full seasons.',
    precision: 'Locality',
  },
  {
    id: 'IND-UK-004', state: 'Uttarakhand', district: 'Rudraprayag', locality: 'Sonprayag-Gaurikund corridor',
    title: 'NGT seeks response on sewage and waste violations on Kedarnath corridor',
    category: 'Pollution', description:
      'The tribunal sought responses on inadequately treated sewage, untapped drains, poor sewer connectivity and solid waste failures along the pilgrimage corridor.',
    severity: 'High', published: '2026-10-08', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/dehradun/ngt-seeks-state-response-on-kedarnath-corridor-eco-norms/articleshow/134796831.cms',
    evidence: 'Lists the specific deficiencies raised in the complaint before the tribunal.',
    precision: 'Locality',
  },
  {
    id: 'IND-UK-005', state: 'Uttarakhand', district: 'Tehri Garhwal',
    title: '826 government primary schools closed in five years',
    category: 'Education', description:
      'The education minister told the Assembly that 826 primary schools closed mainly due to low enrolment, with Tehri Garhwal worst hit at 262 closures.',
    severity: 'High', published: '2026-12-02', source: 'Down To Earth',
    url: 'https://www.downtoearth.org.in/governance/when-migration-shrinks-democracy-uttarakhands-mountain-voice-in-the-delimitation-debate',
    evidence: 'Assembly reply with district-wise school closure figures, linked to out-migration.',
    precision: 'District',
  },
  {
    id: 'IND-UK-006', state: 'Uttarakhand', district: null,
    title: '545 specialist doctor posts vacant; 52,942 patients referred out',
    category: 'Healthcare', description:
      'RTI replies show 52,942 referrals for unavailable facilities and only 295 of 840 sanctioned specialist posts filled in higher facilities.',
    severity: 'Critical', published: '2026-10-08', source: 'India Today',
    url: 'https://www.indiatoday.in/india/story/uttarakhand-specialist-doctor-shortage-52942-patient-referrals-mbbs-probe-3012680-2026-10-08',
    evidence: 'RTI responses giving referral counts and post-wise specialist vacancies.',
    precision: 'State',
  },
  {
    id: 'IND-UK-007', state: 'Uttarakhand', district: 'Champawat, Pauri Garhwal, Bageshwar',
    title: 'Villages without ambulance access carry patients on stretchers',
    category: 'Rural Infrastructure', description:
      'Videos showed villagers carrying patients on makeshift stretchers to health facilities, exposing villages still inaccessible to ambulances.',
    severity: 'High', published: '2026-08-26', source: 'ETV Bharat',
    url: 'https://www.etvbharat.com/en/bharat/people-of-uttarakhand-await-basic-amenities-even-after-26-years-of-its-creation-enn26082602678',
    evidence: 'Links the videos to rural road data tabled in Parliament and audit findings on staff vacancies.',
    precision: 'District', confidence: 'Medium',
  },
  {
    id: 'IND-UK-008', state: 'Uttarakhand', district: 'Uttarkashi', locality: 'Syanachatti',
    title: 'Monsoon landslides block 120 roads including three national highways',
    category: 'Disaster Management', description:
      'Landslides blocked 120 roads and about 100 pilgrims were escorted with ropes across a washed-out stretch of the Yamunotri highway.',
    severity: 'Critical', published: '2026-07-11', event: '2026-07-09', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/uttarakhand/heavy-rain-batters-uttarakhand-3-nh-among-120-roads-shut-100-pilgrims-rescued-on-yamunotri-rout/article71210433.ece',
    evidence: 'Disaster response data on blocked roads, highway closures and the rope rescue.',
    precision: 'District',
  },
  {
    id: 'IND-UK-009', state: 'Uttarakhand', district: 'Dehradun',
    title: 'Open waste burning persists across Dehradun despite prohibitions',
    category: 'Air Quality', description:
      'Garbage and dry leaves continue to be burned at multiple locations, and residents say complaints to the municipal corporation bring no action.',
    severity: 'Medium', published: '2026-12-10', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/dehradun/waste-burning-persists-across-dehradun-as-residents-allege-civic-apathy/articleshow/136633546.cms',
    evidence: 'Report documents recurring open burning and non-enforcement of the prohibition.',
    precision: 'City',
  },
  {
    id: 'IND-UK-010', state: 'Uttarakhand', district: 'Pauri Garhwal, Tehri Garhwal',
    title: 'Hundreds of villages lie empty as out-migration continues',
    category: 'Employment', description:
      'State data show 3,35,841 people migrated between 2018 and 2022 and only 6,282 returned between 2020 and 2025, leaving villages effectively empty.',
    severity: 'High', published: '2026-11-07', source: 'ETV Bharat',
    url: 'https://www.etvbharat.com/hi/bharat/several-villages-are-empty-due-to-migration-in-various-districts-of-uttarakhand-know-situation-state-foundation-day-2026-utn26110405039',
    evidence: 'Compiles district-wise temporary and permanent migration and return figures.',
    precision: 'District', confidence: 'Medium',
  },

  // Himachal Pradesh
  {
    id: 'IND-HP-001', state: 'Himachal Pradesh', district: 'Shimla', locality: 'Sanjauli',
    title: 'Cracks in houses along Shimla twin-tunnel alignment',
    category: 'Public Safety', description:
      'Residents allege cracks in nearly 90% of houses along the tunnel alignment; the High Court halted work pending an expert assessment.',
    severity: 'Critical', published: '2026-12-09', event: '2026-12-09', source: 'ANI',
    url: 'https://www.aninews.in/news/national/general-news/shimla-residents-renew-protest-against-twin-tunnel-alignment-allege-cracks-in-90-pc-of-houses20261209190457',
    evidence: 'Quotes the affected residents’ committee and the court stay pending a technical study.',
    precision: 'Locality',
  },
  {
    id: 'IND-HP-002', state: 'Himachal Pradesh', district: 'Lahaul and Spiti',
    title: 'Heavy snow blocks 150 PWD roads and disrupts power',
    category: 'Roads', description:
      'Snowfall left 150 roads blocked across Lahaul, Udaipur and Spiti subdivisions, and 47 distribution transformers remained non-operational.',
    severity: 'High', published: '2026-12-12', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/himachal/himachal-150-roads-shut-in-snow-hit-lahaul-spiti',
    evidence: 'District administration and disaster authority data on blocked roads and transformer outages.',
    precision: 'District',
  },
  {
    id: 'IND-HP-003', state: 'Himachal Pradesh', district: 'Shimla',
    title: 'NGT issues 32 directives over untreated sewage and 295 dumping hotspots',
    category: 'Waste Management', description:
      'The tribunal flagged 295 waste dumping hotspots, about 44.67% unprocessed rural waste and under-used sewage treatment capacity.',
    severity: 'High', published: '2026-07-19', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/india/2026/Jul/19/ngt-pulls-up-himachal-over-waste-management-issues-32-directives',
    evidence: 'Summarises the directions and the underlying waste and treatment capacity data.',
    precision: 'State',
  },
  {
    id: 'IND-HP-004', state: 'Himachal Pradesh', district: 'Kullu', locality: 'Kasol, Manikaran',
    title: 'Kasol garbage crisis leads to complaint against officials and contractor',
    category: 'Waste Management', description:
      'The pollution board filed a complaint against officials and a private processing firm for failing to clear waste at Kasol and Manikaran.',
    severity: 'High', published: '2026-03-12', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/chandigarh/kasol-garbage-crisis-himachal-pollution-body-files-complaint-against-officers-amid-ngt-probe-10578361',
    evidence: 'Names the officials and firm in the complaint linked to tribunal proceedings.',
    precision: 'Locality',
  },
  {
    id: 'IND-HP-005', state: 'Himachal Pradesh', district: 'Una', locality: 'Swan river catchment',
    title: 'NGT seeks response on untreated industrial effluent entering a stream',
    category: 'Pollution', description:
      'A plea alleged an industrial unit discharged untreated effluent into a village stream, fields and the Swan river, and a board inspection reported non-compliance.',
    severity: 'High', published: '2026-12-03', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/india/2026/Dec/03/ngt-seeks-response-from-himachal-government-on-alleged-industrial-waste-discharge-into-river',
    evidence: 'Cites the application number and the pollution board inspection showing non-compliance.',
    precision: 'District',
  },
  {
    id: 'IND-HP-006', state: 'Himachal Pradesh', district: 'Kullu', locality: 'Beas riverbed',
    title: 'Activists question Beas riverbed excavation near the highway',
    category: 'Flooding', description:
      'Environmentalists warned that excavation and retaining walls could alter flow and sediment movement and raise flood risk, after floods damaged highway stretches.',
    severity: 'Medium', published: '2026-10-22', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/chandigarh/activists-question-beas-riverbed-construction-work-on-highway-going-right-of-way-nhai-10931628',
    evidence: 'Carries the activists’ objections, the highway authority’s response and flood context.',
    precision: 'District',
  },
  {
    id: 'IND-HP-007', state: 'Himachal Pradesh', district: 'Shimla',
    title: '81% of audited government schools lack clean drinking water',
    category: 'Education', description:
      'A social audit of 444 schools found 81% without clean drinking water, 43% without safety fencing and 47% lacking adequate classroom space.',
    severity: 'High', published: '2026-08-20', source: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/cities/chandigarh-news/81-govt-schools-in-shimla-district-lack-clean-drinking-water-43-sans-safety-fencing-social-audit-101787162459276.html',
    evidence: 'Audit percentages for water, fencing, classroom space, furniture and road access.',
    precision: 'District',
  },
  {
    id: 'IND-HP-008', state: 'Himachal Pradesh', district: null,
    title: '236 specialist doctor posts and 612 staff nurse posts vacant',
    category: 'Healthcare', description:
      'The health department’s report shows 447 specialists in position against 683 posts and 1,275 of 1,887 nurse posts filled as of March 2026.',
    severity: 'High', published: '2026-11-30', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/himachal/himachals-health-network-runs-short-of-specialists-nurses',
    evidence: 'Annual administrative report figures on sanctioned and filled posts.',
    precision: 'State',
  },
  {
    id: 'IND-HP-009', state: 'Himachal Pradesh', district: 'Shimla',
    title: 'Synthetic heroin abuse spreads among Himachal youth',
    category: 'Public Safety', description:
      'Government reports and surveys indicate a third of the State’s youth are involved in drug abuse, mostly synthetic drugs, and the State runs anti-drug campaigns.',
    severity: 'Critical', published: '2026-07-08', updated: '2026-12-02', source: 'NDTV',
    url: 'https://www.ndtv.com/india-news/how-chitta-took-over-himachal-pradesh-one-drainpipe-drop-at-a-time-11742177',
    evidence: 'Cites state reports and police statements on youth drug involvement and peddling methods.',
    precision: 'State',
  },
  {
    id: 'IND-HP-010', state: 'Himachal Pradesh', district: 'Shimla',
    title: 'Vehicle restriction permits trigger protests over Shimla road access',
    category: 'Traffic', description:
      'Hundreds of advocates protested for permits to the restricted road serving the High Court, and residents objected to permit conditions and higher fees.',
    severity: 'Medium', published: '2026-06-22', event: '2026-06-03', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/chandigarh/why-shimlas-roads-are-under-restrictions-and-why-residents-are-protecting-10752124',
    evidence: 'Describes the protest, resident objections and the pending multi-stakeholder committee.',
    precision: 'City', confidence: 'Medium',
  },

  // Haryana
  {
    id: 'IND-HR-001', state: 'Haryana', district: 'Gurugram',
    title: 'Gurugram seals 22 construction sites and imposes Rs 2 crore dust fines',
    category: 'Air Quality', description:
      'A pollution crackdown sealed 22 construction sites and imposed more than Rs 2.1 crore in penalties for dust violations in north Gurugram.',
    severity: 'High', published: '2026-12-10', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/cities/delhi/gurugram-air-pollution-crackdown-22-sites-sealed-2-crore-fines-dust-norms-10999700',
    evidence: 'Enforcement data on sealed sites, penalties and mandated camera monitoring.',
    precision: 'District',
  },
  {
    id: 'IND-HR-002', state: 'Haryana', district: 'Gurugram',
    title: 'Gurugram turns to rainwater storage to curb monsoon waterlogging',
    category: 'Flooding', description:
      'Agencies were told to inspect all 408 rainwater harvesting structures and expand two lakes to reduce urban flooding.',
    severity: 'High', published: '2026-12-10', source: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/cities/gurugram-news/gurugram-civic-agencies-told-to-intensify-rainwater-harvesting-anti-pollution-measures-in-city-101796840616021.html',
    evidence: 'Inspection order for harvesting structures and lake expansion to address waterlogging.',
    precision: 'City',
  },
  {
    id: 'IND-HR-003', state: 'Haryana', district: 'Faridabad', locality: 'Pratapgarh',
    title: 'Landfill row: villagers block garbage trucks and clash with police',
    category: 'Waste Management', description:
      'Villagers protested a 50-acre landfill in the Aravalli belt over stench, fumes and leachate, and protesters were detained.',
    severity: 'High', published: '2026-12-10', updated: '2026-12-11', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/explainers/pratapgarh-landfill-row-why-faridabad-villagers-are-protesting',
    evidence: 'Explains the landfill dispute, environmental complaints and the enforcement response.',
    precision: 'Locality',
  },
  {
    id: 'IND-HR-004', state: 'Haryana', district: 'Sonipat, Gurugram, Jhajjar',
    title: 'All Haryana districts breach the annual PM2.5 limit',
    category: 'Air Quality', description:
      'Sonipat recorded the highest population-weighted annual PM2.5 at 85.07 µg/m³, followed by Gurugram and Jhajjar, with state PM2.5 up 19%.',
    severity: 'Critical', published: '2026-12-11', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/gurgaon/pm2-5-levels-up-19-all-haryana-districts-breach-annual-air-quality-limit-sonipat-sees-highest-annual-population-weighted-pm2-5-concentration-followed-by-gurgaon/articleshow/136635200.cms',
    evidence: 'District-level annual PM2.5 values compared with the national standard.',
    precision: 'District',
  },
  {
    id: 'IND-HR-005', state: 'Haryana', district: 'Gurugram',
    title: 'Power staff strike blacks out Gurugram for three days',
    category: 'Electricity', description:
      'A three-day strike over a private distribution licence cut power, water supply and internet, and generated about 5,500 complaints.',
    severity: 'High', status: 'Resolved', published: '2026-10-22', updated: '2026-10-24', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/delhi/gurugram-power-outage-strike-staff-strike-wifi-water-10932029',
    evidence: 'Strike dates, affected services and complaint volume.',
    precision: 'City',
  },
  {
    id: 'IND-HR-006', state: 'Haryana', district: null,
    title: '1,145 villages still get only 16 hours of power daily',
    category: 'Rural Infrastructure', description:
      'While 6,105 villages have 24-hour supply, 1,145 villages remain on 16-hour supply, most of them in south Haryana.',
    severity: 'Medium', published: '2026-09-01', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/gurgaon/1145-haryana-villages-still-get-only-16-hours-of-power-supply/articleshow/133691388.cms',
    evidence: 'Village-wise supply hour data from the State’s feeder schedule.',
    precision: 'State',
  },
  {
    id: 'IND-HR-007', state: 'Haryana', district: null,
    title: '66.9% doctor posts vacant in government medical colleges',
    category: 'Healthcare', description:
      'As of June 2026, 2,572 of 3,843 sanctioned doctor posts were vacant in the eight government medical colleges, with paramedical gaps too.',
    severity: 'Critical', published: '2026-09-19', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/chandigarh/doctors-out-vacancies-up-haryanas-public-hospitals-face-manpower-squeeze/articleshow/134358887.cms',
    evidence: 'Sanctioned and filled post figures for doctors and paramedical staff.',
    precision: 'State',
  },
  {
    id: 'IND-HR-008', state: 'Haryana', district: 'Nuh',
    title: 'Nuh schools lack classrooms and teachers; highest dropout rate',
    category: 'Education', description:
      'Nearly half of teaching posts are vacant, 29 schools have no regular teacher, and the district records a 12.84% dropout rate.',
    severity: 'High', published: '2026-10-07', source: 'The Hindu',
    url: 'https://www.thehindu.com/education/no-classroom-no-fans-inside-a-rural-government-school-in-haryana/article71550342.ece',
    evidence: 'School-level reporting with vacancy and dropout figures for the district.',
    precision: 'District',
  },
  {
    id: 'IND-HR-009', state: 'Haryana', district: 'Panipat', locality: 'Sector 7',
    title: 'Panipat residents protest dirty water and sewage on roads',
    category: 'Water Supply', description:
      'Residents protested dirty water supply and sewage overflow, with a planned 5 MLD treatment plant never built and discharge at four locations.',
    severity: 'High', published: '2026-06-26', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/haryana/panipat-residents-express-anger-over-dirty-water-supply-sewage-overflow-on-roads-in-sector-7',
    evidence: 'Resident protest, the unbuilt treatment plant and identified discharge points.',
    precision: 'Locality',
  },
  {
    id: 'IND-HR-010', state: 'Haryana', district: 'Sonipat', locality: 'NH-44',
    title: 'Ten accident black spots on NH-44; 309 deaths in eight months',
    category: 'Traffic', description:
      'Police recorded 604 accidents and 309 deaths in eight months on NH-44 in Sonipat and identified ten black spots.',
    severity: 'Critical', published: '2026-06-20', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/haryana/10-accident-prone-black-spots-identified-on-nh-44-in-sonepat-accidents-down-death-toll-up',
    evidence: 'Police accident and fatality data with named black-spot stretches.',
    precision: 'District',
  },

  // Punjab
  {
    id: 'IND-PB-001', state: 'Punjab', district: 'Sri Muktsar Sahib', locality: 'Gidderbaha',
    title: 'Gidderbaha residents get black, contaminated tap water for a week',
    category: 'Water Supply', description:
      'Residents of Laxmi Nagar complained of black water for nearly a week, reported illness and protested the supply.',
    severity: 'High', published: '2026-12-02', updated: '2026-12-03', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/punjab/gidderbaha-residents-complain-of-contaminated-water-supply',
    evidence: 'Resident accounts of discoloured supply, illness and protest.',
    precision: 'City',
  },
  {
    id: 'IND-PB-002', state: 'Punjab', district: 'Ludhiana', locality: 'Giaspura',
    title: 'Giaspura service road flooded by sewage overflow near hospital',
    category: 'Sanitation', description:
      'A one-kilometre stretch overflows from manholes whenever it rains, a years-old problem near SPS Hospital.',
    severity: 'Medium', published: '2026-10-11', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/ludhiana/giaspura-stretch-in-ludhiana-plagued-by-sewage-overflow-waterlogging',
    evidence: 'Localised reporting on recurring sewage overflow and waterlogging.',
    precision: 'Locality',
  },
  {
    id: 'IND-PB-003', state: 'Punjab', district: 'Rupnagar',
    title: 'Polluted Sutlej water threatens irrigation and drinking water projects',
    category: 'Pollution', description:
      'A pollution control report to the tribunal flagged effluent from Baddi, with coliform counts up to 2,80,000 MPN, raising concerns for Ropar projects.',
    severity: 'High', published: '2026-12-06', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/punjab/polluted-sutlej-water-raises-concerns-over-irrigation-drinking-water-projects-in-ropar',
    evidence: 'Pollution board findings on effluent and coliform levels in the river.',
    precision: 'District',
  },
  {
    id: 'IND-PB-004', state: 'Punjab', district: 'Ludhiana', locality: 'BRS Nagar',
    title: '14 km of Ludhiana roads dug up for canal water project',
    category: 'Roads', description:
      'Fourteen kilometres were open at 11 sites even though the contract caps uncovered road length at five kilometres.',
    severity: 'Medium', published: '2026-09-30', updated: '2026-10-01', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/ludhiana/violating-compliance-norms-14-km-stretch-dug-up-for-water-project',
    evidence: 'Compares contract conditions with the observed length of dug-up road.',
    precision: 'City',
  },
  {
    id: 'IND-PB-005', state: 'Punjab', district: null,
    title: 'Groundwater extraction at 156% of recharge; 111 of 153 blocks over-exploited',
    category: 'Water Supply', description:
      'Parliamentary data show extraction of 26.27 BCM against 16.80 BCM extractable, with 72.55% of assessment blocks over-exploited.',
    severity: 'Critical', published: '2026-07-29', source: 'Lok Sabha (Ministry of Jal Shakti)',
    sourceType: 'Official',
    url: 'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2000_I53p5u.pdf?source=lsapps',
    evidence: 'Official groundwater assessment figures tabled in Parliament.',
    precision: 'State',
  },
  {
    id: 'IND-PB-006', state: 'Punjab', district: null,
    title: '31,370 teaching posts vacant in government schools',
    category: 'Education', description:
      'The education minister told the Assembly that 20,378 master cadre and 3,733 lecturer posts are vacant among 31,370 total vacancies.',
    severity: 'High', published: '2026-08-05', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/punjab/govt-schools-reel-under-shortage-of-staff-31000-posts-to-be-filled',
    evidence: 'Assembly statement with cadre-wise vacancy figures.',
    precision: 'State',
  },
  {
    id: 'IND-PB-007', state: 'Punjab', district: 'Ferozepur, Sangrur, Tarn Taran',
    title: 'Punjab farm fires up 41% this season with Ferozepur worst hit',
    category: 'Air Quality', description:
      'Stubble burning rose 41%, with Ferozepur at 920 fires, Sangrur at 817 and Tarn Taran at 711, and show-cause notices issued.',
    severity: 'High', published: '2026-12-01', source: 'Hindustan Times',
    url: 'https://www.hindustantimes.com/india-news/punjab-records-41-spike-in-farm-fires-stubble-burning-2026-madhya-pradesh-caqm-air-pollution-101796107118947.html',
    evidence: 'District-wise fire counts and the enforcement response.',
    precision: 'District',
  },
  {
    id: 'IND-PB-008', state: 'Punjab', district: null,
    title: 'Contract staff strike paralysed Punjab bus services',
    category: 'Public Transport', description:
      'More than 7,500 contractual employees against 1,600 regular staff struck in November 2025 and disrupted bus operations.',
    severity: 'Medium', published: '2025-12-04', event: '2025-11-28', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/chandigarh/punjab-transport-strike-attempt-to-murder-problem-10402620',
    evidence: 'Strike date and the contractual-to-regular staffing ratio.',
    precision: 'State',
  },
  {
    id: 'IND-PB-009', state: 'Punjab', district: 'Ludhiana',
    title: 'Rain-triggered power outages leave Ludhiana areas without supply',
    category: 'Electricity', description:
      'Supply snapped on a Wednesday night and many areas were still waiting the next evening, with residents complaining of slow restoration.',
    severity: 'Medium', published: '2026-12-10', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/ludhiana/rain-triggers-power-outages-delay-in-restoration-irks-ludhiana-residents',
    evidence: 'Report on the outage duration and delayed restoration.',
    precision: 'City',
  },
  {
    id: 'IND-PB-010', state: 'Punjab', district: 'Patiala, Ludhiana',
    title: 'Unseasonal rain damages paddy on 13,500 hectares',
    category: 'Agriculture', description:
      'Rain damaged paddy on about 13,500 hectares, with Patiala worst affected at 9,256 hectares and Ludhiana at 2,000.',
    severity: 'Medium', status: 'Resolved', published: '2026-10-13', source: 'The Tribune',
    url: 'https://www.tribuneindia.com/news/punjab/rain-damages-paddy-on-13-5k-hectares-in-punjab',
    evidence: 'District-wise crop damage figures from the agriculture department.',
    precision: 'District',
  },
]
