import type { RawRealIssue } from './schema'

/** Batch 5: north-east states. Coverage is thinner here and is reported as such. */
export const batch5: RawRealIssue[] = [
  {
    id: 'IND-AS-001', state: 'Assam', district: 'Kamrup Metropolitan', locality: 'Ganeshguri',
    title: 'Waterlogging and clogged drains disrupt Guwahati commute',
    category: 'Flooding', description:
      'Stagnant water, clogged drains and damaged roads disrupted commuters, with construction work blocking drainage.',
    severity: 'High', published: '2026-12-07', source: 'The Assam Tribune',
    url: 'https://assamtribune.com/waterlogging-disrupts-commute-in-parts-of-guwahati-clogged-drains-add-to-woes',
    evidence: 'Reports waterlogging locations, choked drains and damaged roads.',
    precision: 'City',
  },
  {
    id: 'IND-AS-002', state: 'Assam', district: 'Cachar', locality: 'Santosh Nagar',
    title: 'Katigorah erosion threatens a village and national highway',
    category: 'Flooding', description:
      'The minister inspected erosion works as five Barak Valley protection projects worth Rs 40 crore were tendered.',
    severity: 'High', published: '2026-12-09', source: 'The Assam Tribune',
    url: 'https://assamtribune.com/assam/katigorah-erosion-threat-assam-plans-protection-for-santosh-nagar-highway-1623752',
    evidence: 'Erosion threat, ministerial inspection and tendered projects.',
    precision: 'Locality',
  },
  {
    id: 'IND-AS-003', state: 'Assam', district: 'Jorhat',
    title: 'Jorhat-Majuli bridge only 45% complete as deadline is revised',
    category: 'Rural Infrastructure', description:
      'Physical progress is 45% and the revised deadline is December 2027, according to a government review.',
    severity: 'Medium', published: '2026-12-08', source: 'Sentinel Assam',
    url: 'https://www.sentinelassam.com/topheadlines/assam-government-urges-faster-work-on-jorhat-majuli-bridge-as-progress-stands-at-45',
    evidence: 'Progress percentage and the revised completion date.',
    precision: 'District',
  },
  {
    id: 'IND-AS-004', state: 'Assam', district: 'Kamrup Metropolitan',
    title: 'Guwahati Ring Road records only 1.63% progress',
    category: 'Roads', description:
      'Physical progress was 1.63% against a 10% milestone due in July 2026.',
    severity: 'Medium', published: '2026-12-11', source: 'Sentinel Assam',
    url: 'https://www.sentinelassam.com/topheadlines/guwahati-ring-road-project-faces-major-delays-achieves-only-163-progress',
    evidence: 'Progress against the project milestone.',
    precision: 'City',
  },
  {
    id: 'IND-AS-005', state: 'Assam', district: 'Kamrup Metropolitan', locality: 'Thakurkuchi',
    title: 'Earth dumping in Khamrenga Beel during ring road work',
    category: 'Pollution', description:
      'Residents allege earth and boulders were dumped into the wetland, risking drainage, fisheries and elephant movement.',
    severity: 'Medium', published: '2026-11-20', source: 'The Assam Tribune',
    url: 'https://assamtribune.com/guwahati/khamrenga-beel-at-crossroads-as-development-raises-ecological-concerns-1623083',
    evidence: 'Resident allegations and the ecological concerns raised.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-AS-006', state: 'Assam', district: null,
    title: 'Assam plans a flood zoning bill to protect riverbanks',
    category: 'Land', description:
      'A proposed bill would regulate construction near riverbanks, alongside a Rs 112 crore embankment project.',
    severity: 'Medium', published: '2026-12-09', source: 'The Assam Tribune',
    url: 'https://assamtribune.com/assam/assam-plans-flood-zoning-bill-in-assembly-to-strengthen-riverbank-embankment-safety-1623737',
    evidence: 'Announced bill and the embankment allocation.',
    precision: 'State',
  },
  {
    id: 'IND-AR-001', state: 'Arunachal Pradesh', district: null, locality: 'NH-113',
    title: 'NH-113 closed seven hours daily for mountain cutting',
    category: 'Roads', description:
      'Border roads work renders more than 100 km of the highway unusable for seven hours a day, affecting local travel.',
    severity: 'High', published: '2026-12-04', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/arunachal-pradesh/living-on-the-borderline-of-development/article71770823.ece',
    evidence: 'Report on daily closure hours and the affected road length.',
    precision: 'State',
  },
  {
    id: 'IND-AR-002', state: 'Arunachal Pradesh', district: 'Siang',
    title: 'Adi community resists the Siang Upper Multipurpose Project',
    category: 'Land', description:
      'Protesters say the project threatens land and livelihoods and would submerge 27 villages.',
    severity: 'Critical', published: '2026-11-07', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/arunachal-pradesh/siang-dam-and-a-threatened-homeland-in-arunachal-pradesh/article71675266.ece',
    evidence: 'Community objections, submergence claims and livelihood concerns.',
    precision: 'District',
  },
  {
    id: 'IND-AR-003', state: 'Arunachal Pradesh', district: 'Longding', locality: 'Longchan',
    title: 'Student unions allege fund diversion in a Rs 19.92 crore road',
    category: 'Roads', description:
      'Unions sought a probe and suspension of work, alleging the alignment was diverted to renovating an old road.',
    severity: 'Medium', published: '2026-12-07', source: 'ThePrint (PTI)',
    url: 'https://theprint.in/india/arunachal-student-unions-allege-fund-diversion-in-rs-19-92-crore-road-project-seek-probe/3119882',
    evidence: 'Union allegations about fund use and the project alignment.',
    precision: 'District', confidence: 'Medium',
  },
  {
    id: 'IND-AR-004', state: 'Arunachal Pradesh', district: 'Lower Dibang Valley',
    title: 'Blockade threat over Dibang project grievances',
    category: 'Roads', description:
      'A local organisation issued a one-week ultimatum and blocked project vehicles from December 4 to 6.',
    severity: 'High', published: '2026-12-09', source: 'The Arunachal Times',
    url: 'https://www.arunachaltimes.in/article/org-issues-week-long-ultimatum-to-nhpc-states',
    evidence: 'Ultimatum, blockade dates and the grievances raised.',
    precision: 'District',
  },
  {
    id: 'IND-AR-005', state: 'Arunachal Pradesh', district: 'Siang', locality: 'Riew',
    title: 'Student team obstructed during village consultations on the dam',
    category: 'Public Safety', description:
      'Villagers prevented a delegation from entering Riew and Beging villages during consultations on the Siang project.',
    severity: 'Medium', published: '2026-12-11', source: 'The Arunachal Times',
    url: 'http://arunachaltimes.in/article/adisu-abkyw-joint-team-touring-villages-faces-obstruction-in-siang-dist',
    evidence: 'Report on the obstruction and the consultation tour.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-MN-001', state: 'Manipur', district: 'Kangpokpi', locality: 'Kangchup',
    title: 'Imphal residents get insufficient potable water; schemes inspected',
    category: 'Water Supply', description:
      'Legislators jointly inspected the intake point and treatment plant after residents reported insufficient potable water.',
    severity: 'High', published: '2026-12-09', source: 'The Sangai Express',
    url: 'https://www.thesangaiexpress.com/Encyc/2026/12/9/by-our-staff-reporter-imphal-dec-9-for-the-first-time-since-the-may-3-2026-violence-saitu-ac-mla-haokholet-kip.html',
    evidence: 'Inspection of supply infrastructure after public complaints.',
    precision: 'District',
  },
  {
    id: 'IND-MN-002', state: 'Manipur', district: 'Imphal West',
    title: 'Manipur faces a 150 MW winter power deficit',
    category: 'Electricity', description:
      'The State power department reports peak demand of 300-310 MW against lower lean-season availability.',
    severity: 'Medium', published: '2026-08-11', source: 'DIPR report (Khalvontawi)',
    sourceType: 'Official',
    url: 'https://www.khalvontawi.in/2026/08/manipur-faces-150-mw-winter-power.html',
    evidence: 'Peak demand and lean-season availability figures.',
    precision: 'State', confidence: 'Medium',
  },
  {
    id: 'IND-MN-003', state: 'Manipur', district: 'Ukhrul', locality: 'Huishu',
    title: 'Association alleges failure to maintain a 22-km rural road',
    category: 'Rural Infrastructure', description:
      'The road connecting Huishu and Khamasom Phungrei is described as severely damaged and impassable.',
    severity: 'Medium', published: '2026-12-04', source: 'Imphal Times',
    url: 'https://www.imphaltimes.com/news/border-area-villages-association-alleges-failure-to-maintain-22-km-pmgsy-road-in-ukhrul',
    evidence: 'Association complaint about the condition of the rural road.',
    precision: 'District', confidence: 'Medium',
  },
  {
    id: 'IND-MN-004', state: 'Manipur', district: null,
    title: 'Postal ballots allowed for conflict-displaced voters',
    category: 'Government Services', description:
      'The election commission announced a postal ballot option for displaced persons ahead of polls.',
    severity: 'Medium', published: '2026-12-11', source: 'Deccan Herald',
    url: 'https://www.deccanherald.com/elections/manipur/no-progres-in-talks-fear-of-attack-prompts-ec-to-go-for-postal-ballots-for-displaced-voters-in-manipur-4251041',
    evidence: 'Commission decision and the displacement context.',
    precision: 'State',
  },
  {
    id: 'IND-ML-001', state: 'Meghalaya', district: 'East Khasi Hills', locality: 'Laban Pyllun',
    title: 'Shillong ropeway project faces protest over water security',
    category: 'Water Supply', description:
      'Residents fear the Rs 151 crore ropeway threatens the Lum Shyllong catchment that supplies their water.',
    severity: 'Medium', published: '2026-12-11', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/shillong-ropeway-project-protest-lum-shyllong-11000597',
    evidence: 'Resident objections and the catchment concern.',
    precision: 'Locality',
  },
  {
    id: 'IND-ML-002', state: 'Meghalaya', district: 'Ri Bhoi', locality: 'Byrnihat',
    title: 'High Court orders water testing over industrial pollution',
    category: 'Pollution', description:
      'The court directed the pollution board to sample the Umtrew river after 19 cancer cases were reported near Byrnihat.',
    severity: 'High', published: '2026-09-10', source: 'The Shillong Times',
    url: 'https://theshillongtimes.com/2026/09/11/mlaya-hc-orders-water-testing-of-umtrew-river',
    evidence: 'Court direction, sampling order and reported cancer cases.',
    precision: 'Locality',
  },
  {
    id: 'IND-ML-003', state: 'Meghalaya', district: null,
    title: '13 lakh tonnes of inventoried coal unaccounted for',
    category: 'Industry', description:
      'A committee reported a shortage of 13,02,456 tonnes of inventoried coal and that no rat-hole mine had been fenced.',
    severity: 'High', published: '2026-10-08', source: 'The Shillong Times',
    url: 'https://theshillongtimes.com/2026/10/08/13l-tonnes-of-inventoried-coal-vanish-in-meghalaya',
    evidence: 'Committee findings on the coal shortfall and mine fencing.',
    precision: 'State',
  },
  {
    id: 'IND-ML-004', state: 'Meghalaya', district: 'East Khasi Hills', locality: 'Shillong',
    title: 'Shillong traffic police turn to data and cameras',
    category: 'Traffic', description:
      'Vehicle counts and speeds are being recorded from Barik to Orchard to identify and ease congestion.',
    severity: 'Medium', published: '2026-12-04', source: 'The Shillong Times',
    url: 'https://theshillongtimes.com/2026/12/05/traffic-dept-turns-to-data-cctvs-to-ease-congestion',
    evidence: 'Details of the traffic data collection and camera plan.',
    precision: 'City',
  },
  {
    id: 'IND-ML-005', state: 'Meghalaya', district: 'East Khasi Hills', locality: 'Wah Umkhrah',
    title: 'Unfinished ramp and debris hamper the Wahumkhrah clean-up',
    category: 'Waste Management', description:
      'Riverfront work blocks excavators and slows the removal of immersion waste.',
    severity: 'Low', published: '2026-10-25', source: 'The Shillong Times',
    url: 'https://theshillongtimes.com/2026/10/25/unfinished-ramp-debris-hamper-wahumkhrah-clean-up',
    evidence: 'Account of the obstruction to the clean-up operation.',
    precision: 'Locality',
  },
  {
    id: 'IND-MZ-001', state: 'Mizoram', district: 'Aizawl', locality: 'North Aizawl',
    title: 'Pumping failure hits water supply in north Aizawl',
    category: 'Water Supply', description:
      'The public health engineering department asked residents to conserve water after a jackwell choke and pumping failure.',
    severity: 'High', published: '2026-10-22', source: 'News on AIR (AIR Aizawl)',
    sourceType: 'Official',
    url: 'https://newsonair.gov.in/wp-content/uploads/2026/10/aizwal-14.pdf',
    evidence: 'Official broadcast on the pumping failure and conservation advisory.',
    precision: 'City',
  },
  {
    id: 'IND-MZ-002', state: 'Mizoram', district: 'Aizawl', locality: 'Chanmari West',
    title: 'Rock slide damages houses and link roads',
    category: 'Disaster Management', description:
      'A geological survey assessment records a June 10 slide that damaged houses and the Chanmari West-Edenthar link roads.',
    severity: 'High', published: '2026-07-23', event: '2026-06-10', source: 'Geological Survey of India',
    sourceType: 'Official',
    url: 'https://bhusanket.gsi.gov.in/Output/LS_Incidence_Report/2026/Preliminary%20assessment%20of%20a%20landslide%20incidence%20at%20Chanmari%20west%2C%20Aizawl%2C%20Aizawl%20district%2C%20Mizoram..pdf',
    evidence: 'Official preliminary landslide assessment with damaged structures.',
    precision: 'Locality',
  },
  {
    id: 'IND-MZ-003', state: 'Mizoram', district: 'Aizawl', locality: 'Republic Veng',
    title: 'Aizawl locality pays cash for plastic waste',
    category: 'Waste Management', description:
      'A local committee bought 116 kg of plastic at Rs 30 per kg for bottles and Rs 10 per kg for bags.',
    severity: 'Low', status: 'Resolved', published: '2026-11-03', source: 'The Assam Tribune',
    url: 'http://assamtribune.com/north-east/aizawl-committee-offers-cash-incentives-to-keep-plastic-waste-out-of-streets-1621928',
    evidence: 'Quantity collected and the incentive rates.',
    precision: 'Locality',
  },
  {
    id: 'IND-MZ-004', state: 'Mizoram', district: 'Lunglei',
    title: 'River overflow displaces 80 families in Lunglei',
    category: 'Flooding', description:
      'Over 80 families were moved to safer places, and landslides or rockfalls were reported at 29 locations statewide.',
    severity: 'High', published: '2026-07-10', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/mizoram/mizoram-battles-rain-fury-over-80-families-moved-to-safer-places/article71206310.ece',
    evidence: 'Displacement figures and statewide landslide reports.',
    precision: 'District',
  },
  {
    id: 'IND-NL-001', state: 'Nagaland', district: 'Kohima', locality: 'Kewhitsütuo Model',
    title: 'Landslide cuts the Kewhitsütuo road; restoration underway',
    category: 'Disaster Management', description:
      'An August 5 landslide cut the road, and restoration by the state disaster authority was due before December 2026.',
    severity: 'High', published: '2026-12-01', event: '2026-08-05', source: 'DIPR Nagaland',
    sourceType: 'Official',
    url: 'https://ipr.nagaland.gov.in/meeting-reviews-road-connectivity-affected-by-landslide-at-kewhitsu-tuo-model',
    evidence: 'Official review of road connectivity and restoration timeline.',
    precision: 'Locality',
  },
  {
    id: 'IND-NL-002', state: 'Nagaland', district: 'Kohima', locality: 'Khonoma',
    title: 'Kohima water supply augmentation from the Teupuiki river reviewed',
    category: 'Water Supply', description:
      'A 22 MLD treatment plant is proposed at Khonoma, with land acquisition still pending.',
    severity: 'Medium', published: '2026-12-01', source: 'DIPR Nagaland',
    sourceType: 'Official',
    url: 'https://ipr.nagaland.gov.in/MEETING-REVIEWS-PROGRESS-OF-KOHIMA-WATER-SUPPLY-AUGMENTATION-PROJECT',
    evidence: 'Official review of the augmentation project and land status.',
    precision: 'City',
  },
  {
    id: 'IND-NL-003', state: 'Nagaland', district: 'Kohima',
    title: 'NH-29 and NH-150 pavement restoration inspected',
    category: 'Roads', description:
      'Restoration of the Dimapur-Kohima highway was targeted for completion on November 30, 2026.',
    severity: 'Medium', published: '2026-11-30', source: 'DIPR Nagaland',
    sourceType: 'Official',
    url: 'https://ipr.nagaland.gov.in/niis-news/inspection-of-major-roads-ongoing-in-and-around-kohima-town',
    evidence: 'Official inspection of ongoing highway restoration.',
    precision: 'City',
  },
  {
    id: 'IND-NL-004', state: 'Nagaland', district: 'Kohima', locality: 'Kisama',
    title: 'Hornbill Festival generates 28,139 kg of waste',
    category: 'Waste Management', description:
      'An audit found 17,454 kg compostable and 3,220 kg recyclable material diverted from the dumpsite.',
    severity: 'Low', status: 'Resolved', published: '2026-12-09', source: 'DIPR Nagaland',
    sourceType: 'Official',
    url: 'https://ipr.nagaland.gov.in/niis-news/himalayan-cleanup-2026-report-and-hornbill-festival-waste-audit-released',
    evidence: 'Official waste audit quantities and diversion figures.',
    precision: 'Locality',
  },
  {
    id: 'IND-NL-005', state: 'Nagaland', district: 'Dimapur',
    title: 'Smart meter resistance under the distribution scheme in Dimapur',
    category: 'Electricity', description:
      'Works worth Rs 459.22 crore were sanctioned, but consumers are reluctant to accept smart meters.',
    severity: 'Medium', published: '2026-12-08', source: 'DIPR Nagaland',
    sourceType: 'Official',
    url: 'https://ipr.nagaland.gov.in/supongmeren-jamir-chairs-first-dec-meeting-on-rdss-in-dimapur',
    evidence: 'Official meeting record on sanctioned works and consumer reluctance.',
    precision: 'District',
  },
  {
    id: 'IND-TR-001', state: 'Tripura', district: 'West Tripura', locality: 'Agartala',
    title: 'One hour of rain submerges Agartala roads again',
    category: 'Sanitation', description:
      'Knee-deep water at Paradise Chowmuhani and Melarmath raised questions about the Smart City drainage work.',
    severity: 'High', published: '2026-06-22', source: 'Tripura Info',
    url: 'https://tripurainfo.com/EnglishNews.aspx?intnid=7036&title=One-Hour-of-Rain-City-Under-Water-Questions-Mount-Over-Agartala-Smart-City-Project',
    evidence: 'Location-level flooding after short rainfall and the Smart City question.',
    precision: 'City',
  },
  {
    id: 'IND-TR-002', state: 'Tripura', district: 'West Tripura', locality: 'Agartala',
    title: 'Smart meter row: inflated power bills trigger protests',
    category: 'Electricity', description:
      'The government froze collection of flagged bills after public anger over smart meters, and thousands were arrested during protests.',
    severity: 'High', published: '2026-08-21', source: 'The Wire',
    url: 'https://m.thewire.in/article/rights/after-public-anger-over-smart-meters-tripura-govt-orders-freeze-on-collection-of-inflated-power-bills',
    evidence: 'Government order freezing collection and the scale of protests.',
    precision: 'City',
  },
  {
    id: 'IND-TR-003', state: 'Tripura', district: 'West Tripura', locality: 'Agartala',
    title: 'Three thousand flood-affected people sheltered in thirty relief camps',
    category: 'Flooding', description:
      'The district administration prepared for contingencies as monsoon rain continued and relief camps opened.',
    severity: 'High', published: '2026-08-25', source: 'Tripura Info',
    url: 'https://tripurainfo.com/EnglishNews.aspx?intnid=7998&title=Three-thousand-flood-affected-people-sheltered-in-thirty-relief-camps-in-west-Tripura',
    evidence: 'Relief camp and sheltered population figures.',
    precision: 'City',
  },
  {
    id: 'IND-TR-004', state: 'Tripura', district: 'West Tripura', locality: 'College Tilla',
    title: 'Two new Agartala water treatment plants ordered',
    category: 'Water Supply', description:
      'The Chief Minister told the Assembly that two plants with combined capacity of 1,191 lakh litres a day are targeted for 2027 and 2028.',
    severity: 'Medium', published: '2026-08-28', source: 'Tripura Info',
    url: 'https://tripurainfo.com/EnglishNews.aspx?intnid=8041&title=Two-new-water-treatment-plants-planned-for-Agartala-CM-tells-Assembly',
    evidence: 'Assembly statement on plant capacity and target years.',
    precision: 'City',
  },
  {
    id: 'IND-SK-001', state: 'Sikkim', district: 'Gyalshing', locality: 'Singlitam',
    title: 'Singlitam and Rimbi landslides displace households',
    category: 'Disaster Management', description:
      'A relief centre shelters 33 people while roads stay blocked and debris clearance continues.',
    severity: 'Critical', published: '2026-09-15', source: 'IPR Sikkim (SSDMA)',
    sourceType: 'Official',
    url: 'https://ipr.sikkim.gov.in/Home/PressReleases?slug=press-release-from-ssdma-government-of-sikkim',
    evidence: 'Official disaster management release on shelter and road clearance.',
    precision: 'Locality',
  },
  {
    id: 'IND-SK-002', state: 'Sikkim', district: 'Gangtok',
    title: 'Only 40% of Gangtok is connected to piped sewerage',
    category: 'Sanitation', description:
      'A baseline survey shows most households depend on septic and holding tanks, far below national benchmarks.',
    severity: 'Medium', published: '2026-09-17', updated: '2026-09-19', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/sikkim/sikkims-sewerage-system-remains-underdeveloped-compared-to-national-benchmarks-report/article71475300.ece',
    evidence: 'Survey findings on sewer connections and household dependence.',
    precision: 'City',
  },
  {
    id: 'IND-SK-003', state: 'Sikkim', district: 'Gangtok',
    title: 'Joint inspections enforce the single-use plastic ban',
    category: 'Waste Management', description:
      'Pollution board drives covered Gangtok, Namchi, Jorethang, Rangpo, Mangan, Singtam and Gyalshing.',
    severity: 'Low', published: '2026-12-03', source: 'Government of Sikkim (SPCB)',
    sourceType: 'Official',
    url: 'https://www.sikkim.gov.in/media/press-release/press-info?id=166285&name=Press+Release+from+Sikkim+Pollution+Control+Board-Sikkim',
    evidence: 'Official press release listing enforcement locations.',
    precision: 'City',
  },
  {
    id: 'IND-SK-004', state: 'Sikkim', district: null,
    title: 'High Court order bans dumping waste into jhoras and rivers',
    category: 'Pollution', description:
      'A pollution board notice prohibits untreated waste and sewage discharge into water sources statewide.',
    severity: 'High', published: '2026-10-08', source: 'Government of Sikkim (SPCB)',
    sourceType: 'Official',
    url: 'https://www.sikkim.gov.in/uploads/Notifications/Public_Notice,_State_Pollution_Control_Board_34_20261008.pdf',
    evidence: 'Official public notice giving effect to the court direction.',
    precision: 'State',
  },
  {
    id: 'IND-SK-005', state: 'Sikkim', district: 'Gangtok',
    title: 'Sikkim towns get two to three hours of water daily',
    category: 'Water Supply', description:
      'Non-revenue water is about 50% and a development project covers seven towns including Gangtok.',
    severity: 'High', published: '2026-09-30', source: 'Development Asia (ADB)',
    sourceType: 'Official',
    url: 'https://development.asia/insight/taking-sikkim-new-heights-rethinking-water-and-sanitation-mountain-towns',
    evidence: 'Analysis of supply hours, non-revenue water and the project coverage.',
    precision: 'State', confidence: 'Medium',
  },
]
