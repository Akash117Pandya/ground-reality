import type { RawRealIssue } from './schema'

/** Batch 3: Bihar, Jharkhand, Chhattisgarh, Odisha, West Bengal. */
export const batch3: RawRealIssue[] = [
  // Bihar
  {
    id: 'IND-BR-001', state: 'Bihar', district: 'Gopalganj, Saran, Muzaffarpur',
    title: 'Gandak embankment and dam breaches flood north-west Bihar',
    category: 'Flooding', description:
      'After record discharge from the Valmikinagar barrage, fresh breaches hit the Shitalpur dam, the Panapur embankment and a Tirhut ring bund, inundating dozens of villages.',
    severity: 'Critical', published: '2026-10-01', event: '2026-10-01', updated: '2026-10-10', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/bihar/bihar-flood-fresh-breach-in-the-embankment-in-saran-gopalganj-and-muzaffarpur/article71533681.ece',
    evidence: 'Reports the fresh breaches and flooding, following earlier breaches in the Champaran districts.',
    precision: 'District',
  },
  {
    id: 'IND-BR-002', state: 'Bihar', district: '14 flood-affected districts',
    title: 'Over 4,000 government schools submerged in flood-hit districts',
    category: 'Education', description:
      'More than 4,000 schools were submerged across 14 districts, putting schooling of over three lakh students at risk before half-yearly examinations.',
    severity: 'High', published: '2026-09-09', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/bihar/over-4000-government-schools-submerged-across-14-flood-hit-districts-in-bihar/article71447219.ece',
    evidence: 'School and student counts affected by flooding, with the exam schedule context.',
    precision: 'State',
  },
  {
    id: 'IND-BR-003', state: 'Bihar', district: 'Vaishali',
    title: 'Boat capsize in the Ganga kills 13 children',
    category: 'Public Safety', description:
      'A boat carrying about 30 people capsized on October 13, 2026, killing 13 children; the report links the tragedy to unsafe boats and poor road connectivity.',
    severity: 'Critical', published: '2026-10-17', event: '2026-10-13', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/bihar/a-10-minute-boat-ride-that-cost-13-young-lives-in-bihars-vaishali-district/article71592536.ece',
    evidence: 'Documents the capsize, the death toll and the unregulated ferry context.',
    precision: 'District',
  },
  {
    id: 'IND-BR-004', state: 'Bihar', district: 'Darbhanga',
    title: 'Residents move Supreme Court to save encroached ponds',
    category: 'Water Supply', description:
      'A citizens’ group in the city of ponds sought restoration and reclamation of water bodies, arguing that encroachment is destroying water storage.',
    severity: 'Medium', published: '2026-08-28', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/bihar/city-of-ponds-residents-of-bihars-darbhanga-town-wade-into-legal-battle-to-save-water-bodies/article71402242.ece',
    evidence: 'Reports the petition seeking restoration rather than cosmetic beautification.',
    precision: 'District',
  },
  {
    id: 'IND-BR-005', state: 'Bihar', district: 'Patna',
    title: 'Garbage accumulation as six transfer stations stay unbuilt',
    category: 'Waste Management', description:
      'Legislative council members flagged garbage accumulation across Patna and delays in building six transfer stations, linking it to rising pollution.',
    severity: 'High', published: '2026-12-02', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/patna/members-flag-garbage-woes-delay-in-transfer-stations-construction/articleshow/136381804.cms',
    evidence: 'Council discussion of waste accumulation and the delayed transfer stations.',
    precision: 'City',
  },
  {
    id: 'IND-BR-006', state: 'Bihar', district: 'Patna', locality: 'Patna City',
    title: 'Post-Diwali smog pushes Patna AQI to the year’s highest of 280',
    category: 'Air Quality', description:
      'Patna’s air quality index reached 280 on November 9, 2026 with dense smog on J P Ganga Path and Patna City recording the worst air.',
    severity: 'High', published: '2026-11-09', event: '2026-11-09', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/patna/bihar-gasps-as-post-diwali-pollution-sends-aqi-soaring-patna-city-worst-hit/articleshow/135688704.cms',
    evidence: 'AQI reading, timing and the worst-affected area.',
    precision: 'City',
  },
  {
    id: 'IND-BR-007', state: 'Bihar', district: 'Patna', locality: 'Bakarganj, Anandpuri, Kurji, Saidpur',
    title: 'Patna road-over-drain projects run behind deadline',
    category: 'Sanitation', description:
      'Four drain-covering works resumed after the monsoon break with agencies working from both ends, after months of delay left open drains and dug-up roads.',
    severity: 'Medium', published: '2026-12-01', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/patna/four-drain-covering-projects-resume-after-monsoon-break/articleshow/136345239.cms',
    evidence: 'Status of the four works and the delay in completing them.',
    precision: 'Locality',
  },
  {
    id: 'IND-BR-008', state: 'Bihar', district: 'Patna',
    title: 'District orders repair of all non-functional streetlights',
    category: 'Electricity', description:
      'The district magistrate directed officials to repair all non-functional streetlights before Diwali with daily targets; the corporation later announced 100 additional lights per ward.',
    severity: 'Medium', published: '2026-10-15', updated: '2026-11-05', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/patna/fix-faulty-streetlights-before-diwali-patna-dm/articleshow/134971691.cms',
    evidence: 'Administrative direction and later ward-level lighting addition.',
    precision: 'City',
  },
  {
    id: 'IND-BR-009', state: 'Bihar', district: null,
    title: 'CAG finds inflated tap coverage and unsafe water in 28 of 38 districts',
    category: 'Water Supply', description:
      'The audit found poor water quality from arsenic, fluoride and iron in 28 districts, inflated rural coverage figures and a missed urban coverage target.',
    severity: 'High', published: null, source: 'Comptroller and Auditor General of India',
    sourceType: 'Official',
    url: 'https://cag.gov.in/uploads/download_audit_report/2025/Report-No.-6-of-2025--Report-of-the-Comptroller-and-Auditor-General-of-India-on-Implementation-of-Har-Ghar-Nal-Ka-Jal-Yojana-in-Bihar-06a61e18d095685.81184349.pdf',
    evidence: 'Audit report on water quality, coverage reporting and missed targets.',
    precision: 'State',
  },
  {
    id: 'IND-BR-010', state: 'Bihar', district: null,
    title: 'Students protest recruitment exam paper leaks and vacant public posts',
    category: 'Employment', description:
      'Protests over the public service commission process reflect lakhs of vacancies in teaching and health, delayed notifications and repeated exam controversies.',
    severity: 'High', published: '2026-08-27', source: 'Frontline (The Hindu)',
    url: 'https://frontline.thehindu.com/politics/bihar-student-protests-bpsc/article71396695.ece',
    evidence: 'Links the protests to two decades of low public hiring and exam controversies.',
    precision: 'State',
  },

  // Jharkhand
  {
    id: 'IND-JH-001', state: 'Jharkhand', district: 'Ranchi', locality: 'Kantatoli, Kokar, Lalpur',
    title: 'Ranchi water pipelines run through choked drains',
    category: 'Water Supply', description:
      'Residents say drinking water lines run through or beside clogged drains, and contaminated water seeps into pipes through leakages when drains overflow.',
    severity: 'High', published: '2026-11-25', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/ranchi/residents-voice-contaminated-water-concern-as-supply-lines-run-through-clogged-drains/articleshow/136163320.cms',
    evidence: 'Locality accounts of supply lines laid through choked drains and contamination risk.',
    precision: 'Locality',
  },
  {
    id: 'IND-JH-002', state: 'Jharkhand', district: null,
    title: 'Nearly half of Jal Jeevan Mission 2.0 funds unspent',
    category: 'Rural Infrastructure', description:
      'Nearly 50% of Jal Jeevan Mission 2.0 funds and over 75% of sanitation phase-two funds remained unutilised, with eight divisions at zero expenditure.',
    severity: 'High', published: '2026-12-11', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/ranchi/nearly-50-of-jal-jeevan-mission-2-0-funds-unspent-8-divisions-record-zero-expenditure/articleshow/136662062.cms',
    evidence: 'Division-wise expenditure data for the current financial year.',
    precision: 'State',
  },
  {
    id: 'IND-JH-003', state: 'Jharkhand', district: 'Dumka', locality: 'Ukhrapahari, Burhidangal',
    title: 'Seasonal water scarcity forces migration from Adivasi villages',
    category: 'Water Supply', description:
      'Households faced severe seasonal scarcity and families left temporarily to earn money; authorities later outlined a deep tubewell, recharge and tankers.',
    severity: 'High', published: '2026-10-27', source: 'Dialogue Earth',
    url: 'https://dialogue.earth/en/water/after-dialogue-earth-report-jharkhand-officials-outline-plans-to-address-water-shortages-in-adivasi-villages',
    evidence: 'Report on the shortage and the official response about three months later.',
    precision: 'Locality',
  },
  {
    id: 'IND-JH-004', state: 'Jharkhand', district: 'Hazaribagh',
    title: 'High Court warns of contempt over encroached parking and traffic chaos',
    category: 'Traffic', description:
      'Hearing a petition on encroached parking, non-operational cameras and non-compliance, the court held that safe roads are a State duty and warned of contempt.',
    severity: 'High', published: '2026-01-15', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/legal-news/state-must-provide-safe-roads-jharkhand-high-court-warns-officials-of-contempt-over-encroachment-traffic-in-hazaribagh-10474548',
    evidence: 'Court order and the deficiencies raised in the public interest petition.',
    precision: 'City',
  },
  {
    id: 'IND-JH-005', state: 'Jharkhand', district: 'Ranchi', locality: 'Jaipal Singh Munda Stadium',
    title: 'Civil services exam irregularities trigger weeks-long protest',
    category: 'Employment', description:
      'Aspirants alleged paper leaks after 2,204 candidates were shortlisted for 103 posts and camped in Ranchi for over three weeks demanding a CBI inquiry.',
    severity: 'High', published: '2026-08-05', event: '2026-07-23', updated: '2026-08-20', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/jharkhand-jpsc-job-protest-hemant-soren-government-10819862',
    evidence: 'Details the protest, shortlisting ratio, arrests and the cancelled examination.',
    precision: 'City',
  },
  {
    id: 'IND-JH-006', state: 'Jharkhand', district: 'Ranchi',
    title: 'Municipal corporation ordered to assess air-pollution-linked illness',
    category: 'Air Quality', description:
      'The health wing was directed to document pollution-related illness, while Ranchi, Jamshedpur and Dhanbad still exceed the annual PM10 standard.',
    severity: 'High', published: '2026-10-30', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/ranchi/rmc-seeks-data-on-ranchis-pollution-levels-and-related-health-impacts/articleshow/135363090.cms',
    evidence: 'Committee direction and monitoring data on PM10 exceedances and fund use.',
    precision: 'City',
  },
  {
    id: 'IND-JH-007', state: 'Jharkhand', district: 'Bokaro', locality: 'Kathara',
    title: 'Slurry pond breach sends coal waste towards the Damodar',
    category: 'Pollution', description:
      'A breach at a coal washery slurry pond washed coal waste toward the Damodar river over two to three days, and the pollution board opened an inquiry.',
    severity: 'High', published: '2026-10-09', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/ranchi/slurry-pond-breach-at-washery-sends-coal-waste-towards-damodar-river/articleshow/134833356.cms',
    evidence: 'Report on the breach, the discharged material and the board’s inquiry.',
    precision: 'Locality',
  },
  {
    id: 'IND-JH-008', state: 'Jharkhand', district: 'Dumka', locality: 'Badalpara-Kalyanpur',
    title: 'Coal exploration without Gram Sabha consent sparks clash',
    category: 'Land', description:
      'Villagers protesting a coal project for three months held a company official hostage over drilling without consent; 12 police were injured in the rescue.',
    severity: 'High', published: '2026-11-24', event: '2026-11-21', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/india/jharkhand-dumka-coal-block-clash-gm-held-hostage-policemen-injured-10976820',
    evidence: 'Reports the opposition, alleged drilling without consent and the clash.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-JH-009', state: 'Jharkhand', district: 'Ranchi', locality: 'Arki block',
    title: 'No bridge over the Karkari river: villagers carry a woman in labour',
    category: 'Rural Infrastructure', description:
      'Savmarangbeda lacks an all-weather road and bridge, so when a woman went into labour during heavy rain villagers carried her across the swollen river.',
    severity: 'High', published: '2026-07-13', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/india/2026/Jul/13/no-bridge-no-road-villagers-carry-pregnant-woman-on-shoulders-across-swollen-river-in-jharkhand-2',
    evidence: 'Account of monsoon isolation and the emergency river crossing.',
    precision: 'Locality',
  },
  {
    id: 'IND-JH-010', state: 'Jharkhand', district: 'Hazaribagh', locality: 'Mandi',
    title: 'Hazaribagh races to make a 200-tonne waste plant functional',
    category: 'Waste Management', description:
      'The municipal corporation is preparing a 200 tonnes per day processing plant at Mandi to tackle mounting disposal problems.',
    severity: 'Medium', published: '2026-11-28', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/ranchi/hazaribag-civic-body-plans-to-make-200-tonne-waste-processing-plant-functional-by-jan-26/articleshow/136246132.cms',
    evidence: 'Plant capacity, location and the planned commissioning date.',
    precision: 'City',
  },

  // Chhattisgarh
  {
    id: 'IND-CG-001', state: 'Chhattisgarh', district: 'Raipur',
    title: 'Survey finds sanitation workers without toilets, IDs or safety gear',
    category: 'Sanitation', description:
      'A human rights commission survey of about 8,000 Raipur sanitation workers found many lack household toilets and protective equipment.',
    severity: 'High', published: '2026-10-20', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/chhattisgarh-shrc-law-interns-survey-raipur-sanitation-workers-10929529',
    evidence: 'Survey findings on living conditions and safety equipment for sanitation workers.',
    precision: 'City',
  },
  {
    id: 'IND-CG-002', state: 'Chhattisgarh', district: 'Raipur',
    title: 'High Court tells departments to fix bad roads without court orders',
    category: 'Roads', description:
      'The High Court expressed displeasure that civic bodies act on poor roads only after court intervention.',
    severity: 'High', published: '2026-10-16', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/raipur/fix-bad-roads-without-waiting-for-court-orders-hc-tells-chhattisgarh-authorities/articleshow/134998727.cms',
    evidence: 'Court remarks on the condition of roads and delayed civic action.',
    precision: 'State',
  },
  {
    id: 'IND-CG-003', state: 'Chhattisgarh', district: 'Bilaspur',
    title: 'High Court pulls up municipal corporation over stalled road repairs',
    category: 'Roads', description:
      'The court noted no substantial progress inside Bilaspur municipal limits despite petitions filed in 2021.',
    severity: 'High', published: '2026-10-10', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/raipur/hc-pulls-up-state-govt-bmc-over-poor-roads/articleshow/134856901.cms',
    evidence: 'Court proceedings on long-pending road repair works.',
    precision: 'City',
  },
  {
    id: 'IND-CG-004', state: 'Chhattisgarh', district: 'Bijapur',
    title: 'Rs 19 crore irregularities in 24 road projects; 13 engineers suspended',
    category: 'Roads', description:
      'An inquiry found roads existed on paper only, with inflated claims in Maoist-affected Bijapur, and 13 engineers were suspended.',
    severity: 'High', published: '2026-11-19', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/raipur/roads-exist-on-paper-not-on-ground-rs-19cr-irregularities-unearthed-in-bastar-13-engineers-suspended/articleshow/135994372.cms',
    evidence: 'Inquiry findings on non-existent roads and disciplinary action.',
    precision: 'District',
  },
  {
    id: 'IND-CG-005', state: 'Chhattisgarh', district: 'Raipur', locality: 'Samta Colony',
    title: 'Missing drain maps and encroachments cause Raipur drainage collapse',
    category: 'Flooding', description:
      'Residents of Samta Colony, Choubey Colony and Devendra Nagar were waterlogged as nullahs choked and drainage records were missing.',
    severity: 'High', published: '2026-07-05', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/raipur/missing-records-encroachments-rain-expose-raipurs-drainage-collapse/articleshow/132202562.cms',
    evidence: 'Reporting on choked nullahs, missing records and affected colonies.',
    precision: 'City',
  },
  {
    id: 'IND-CG-006', state: 'Chhattisgarh', district: 'Raipur',
    title: 'Streetlight sets distributed but dark stretches persist',
    category: 'Electricity', description:
      'Despite 1,900 streetlight sets distributed, more than twelve localities report inadequate lighting, with Rs 50 lakh allocated for repairs.',
    severity: 'Medium', published: '2026-11-03', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/raipur/1-9k-streetlight-sets-distributed-but-dark-stretches-persist-in-raipur/articleshow/135510821.cms',
    evidence: 'Distribution figures against continued dark stretches and repair allocation.',
    precision: 'City',
  },
  {
    id: 'IND-CG-007', state: 'Chhattisgarh', district: 'Raipur',
    title: 'Discom cuts power to 747 government offices over dues',
    category: 'Electricity', description:
      'The distribution company disconnected 747 government connections owing Rs 12.83 crore, and 417 offices cleared arrears after disconnection.',
    severity: 'Medium', published: '2026-09-15', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/india/2026/Sep/15/chhattisgarh-discom-disconnects-power-to-government-departments-over-rs-3000-crore-dues',
    evidence: 'Disconnection counts and the arrears cleared afterwards.',
    precision: 'State',
  },
  {
    id: 'IND-CG-008', state: 'Chhattisgarh', district: 'Raipur',
    title: 'State prepares river revival plans after High Court rap on pollution',
    category: 'Pollution', description:
      'After court criticism, the State began geo-tagged river origin mapping and district revival plans for 11 rivers including the Shivnath and Kharun.',
    severity: 'High', published: '2026-07-19', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/after-high-court-rap-over-river-pollution-how-chhattisgarh-is-course-correcting-10793001',
    evidence: 'Details the revival planning and geo-tagging response to the court order.',
    precision: 'State',
  },

  // Odisha
  {
    id: 'IND-OD-001', state: 'Odisha', district: 'Ganjam',
    title: 'Cyclone Arnab drives an unprecedented Rushikulya flood',
    category: 'Flooding', description:
      'Patrapur recorded 546 mm of rain and peak discharge at Purushottampur reached 6,908 cumec despite dam storage being lowered.',
    severity: 'Critical', published: '2026-11-02', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/odisha/2026/Nov/02/lowering-water-storage-was-not-enough-cyclone-arnab-poured-70-of-october-rain-in-2-days-odisha-govt',
    evidence: 'Official rainfall and discharge figures for the flood event.',
    precision: 'District',
  },
  {
    id: 'IND-OD-002', state: 'Odisha', district: 'Cuttack', locality: 'Jhola Sahi',
    title: 'Cuttack localities flood as branch drains stay choked with silt',
    category: 'Flooding', description:
      'Knee-deep water was reported in Jhola Sahi, Sutahat and Hatipokhari, with residents blaming failed drain desilting.',
    severity: 'High', published: '2026-10-29', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/cities/bhubaneswar/2026/Oct/29/cyclone-induced-rainfall-triggers-severe-waterlogging-in-cuttack-city',
    evidence: 'Location-level waterlogging reports and the desilting failure allegation.',
    precision: 'City',
  },
  {
    id: 'IND-OD-003', state: 'Odisha', district: 'Mayurbhanj', locality: 'Baripada',
    title: 'Encroached rivers leave Baripada wards waterlogged every monsoon',
    category: 'Flooding', description:
      'Three rivers turned into drains through encroachment, and a Rs 161 crore restoration project awaits approval.',
    severity: 'High', published: '2026-07-01', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/odisha/2026/Jul/01/baripada-battles-waterlogging-woes-as-rivers-turn-into-drains',
    evidence: 'Local reporting on encroachment and the pending restoration project.',
    precision: 'City',
  },
  {
    id: 'IND-OD-004', state: 'Odisha', district: 'Khordha',
    title: 'Bhubaneswar and Cuttack told to desilt major drains three times a year',
    category: 'Sanitation', description:
      'The government ordered thrice-yearly desilting after silt of three to four feet narrowed drains, and planned flood sensors linked to a command centre.',
    severity: 'Medium', published: '2026-08-21', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/story/states/odisha/2026/aug/21/in-odisha-bmc-cmc-asked-to-desilt-major-drains-thrice-a-year-to-tackle-urban-flooding',
    evidence: 'Administrative direction based on documented silt accumulation in drains.',
    precision: 'City',
  },
  {
    id: 'IND-OD-005', state: 'Odisha', district: 'Khordha', locality: 'Jayadev Vihar',
    title: 'Bhubaneswar drain desilting lags as monsoon arrives',
    category: 'Sanitation', description:
      'Work on a 9.2-kilometre drain had not begun as the monsoon arrived, raising flooding fears in Jayadev Vihar and Bomikhal.',
    severity: 'High', published: '2026-06-13', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/cities/bhubaneswar/2026/Jun/13/monsoon-is-here-but-cleaning-of-bhubaneswar-drains-drags-feet',
    evidence: 'Status of specific drain cleaning works before the monsoon.',
    precision: 'Locality',
  },
  {
    id: 'IND-OD-006', state: 'Odisha', district: 'Sambalpur', locality: 'Dalaipada',
    title: 'Freshly relaid Sambalpur roads crack and sink after rain',
    category: 'Roads', description:
      'A road near the Jagannath temple in Dalaipada sank by a foot weeks after resurfacing, raising quality concerns.',
    severity: 'Medium', published: '2026-07-09', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/odisha/2026/Jul/09/freshly-laid-city-roads-fail-rain-test-in-odishas-sambalpur',
    evidence: 'Specific road failure shortly after resurfacing.',
    precision: 'City',
  },
  {
    id: 'IND-OD-007', state: 'Odisha', district: 'Khordha', locality: 'Nayapalli',
    title: 'Cyclone rain floods 13 Bhubaneswar wards',
    category: 'Disaster Management', description:
      'Thirteen of 67 wards reported clogged drains and waterlogged roads, with plastic choking the Nayapalli drain.',
    severity: 'High', published: '2026-11-20', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/bhubaneswar/waterlogged-roads-greet-twin-city-commuters-civic-bodies-press-emergency-button/articleshow/136032100.cms',
    evidence: 'Ward-level flooding reports and emergency drain clearing.',
    precision: 'City',
  },
  {
    id: 'IND-OD-008', state: 'Odisha', district: 'Khordha',
    title: 'Cabinet approves Rs 1,500 crore river revival and dredging plan',
    category: 'Pollution', description:
      'The State approved Rs 1,000 crore for nine rivers and seven drainage channels and Rs 500 crore for river-mouth dredging.',
    severity: 'Medium', published: '2026-12-12', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/odisha/2026/Dec/12/odisha-approves-two-initiatives-worth-rs-1500-crore-on-river-revival-flood-mitigation',
    evidence: 'Cabinet approval details and the allocation split.',
    precision: 'State',
  },

  // West Bengal
  {
    id: 'IND-WB-001', state: 'West Bengal', district: null,
    title: 'CAG flags 54% medical officer shortage and drug gaps',
    category: 'Healthcare', description:
      'The audit found a 91% specialist shortage at community health centres and a 63% shortage of general duty attendants at district hospitals.',
    severity: 'High', published: '2026-08-01', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/kolkata/cag-report-west-bengal-public-healthcare-doctor-shortage-sskm-hospital-infrastructure-gaps-10813607',
    evidence: 'Audit findings on specialist and attendant vacancies and infrastructure gaps.',
    precision: 'State',
  },
  {
    id: 'IND-WB-002', state: 'West Bengal', district: 'Kolkata', locality: 'Tala',
    title: 'Trunk pipeline burst leaves thousands without water for days',
    category: 'Water Supply', description:
      'A 72-inch pipeline leaked over five million gallons, hitting supply in Rajabazar, College Street and Ballygunge.',
    severity: 'High', published: '2026-11-12', updated: '2026-11-19', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/kolkata/kmc-sealdah-railway-division-join-hands-for-pipeline-repair-plan-as-water-woes-continue-in-kolkata-tala/article71718830.ece',
    evidence: 'Pipeline size, leaked volume and affected localities.',
    precision: 'Locality',
  },
  {
    id: 'IND-WB-003', state: 'West Bengal', district: 'North 24 Parganas', locality: 'Panihati',
    title: 'Waterlogging halts factory operations for months',
    category: 'Flooding', description:
      'Waterlogging and poor drainage halted industrial activity, with one company shutting six units for a month twice and 6,500 workers affected.',
    severity: 'High', published: '2026-09-14', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/west-bengal/waterlogging-poor-drainage-have-halted-industrial-activity-in-west-bengal-panihati-municipality-for-months/article71463821.ece',
    evidence: 'Factory shutdowns, affected workforce and the drainage cause.',
    precision: 'City',
  },
  {
    id: 'IND-WB-004', state: 'West Bengal', district: null,
    title: 'Bengal targets zero pollutant discharge into the Hooghly in two years',
    category: 'Pollution', description:
      'The government set a two-year target and pushed sewage treatment projects, buying land where public land is unavailable.',
    severity: 'Medium', published: '2026-12-11', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/west-bengal/2026/Dec/11/no-pollutant-to-enter-hooghly-in-two-years-bengal-govt-sets-target',
    evidence: 'Stated target and the sewage treatment project measures.',
    precision: 'State',
  },
  {
    id: 'IND-WB-005', state: 'West Bengal', district: 'North 24 Parganas', locality: 'New Town',
    title: 'New Town waste returns to Dhapa dump after disposal impasse',
    category: 'Waste Management', description:
      'The development authority allowed temporary dumping at Dhapa after a deadlock that began on December 1.',
    severity: 'Medium', published: '2026-12-10', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/kolkata/new-dump-off-grid-nt-garbage-returns-to-dhapa/articleshow/136603444.cms',
    evidence: 'Reports the disposal impasse and the temporary arrangement.',
    precision: 'City',
  },
  {
    id: 'IND-WB-006', state: 'West Bengal', district: 'Nadia, North 24 Parganas',
    title: '73% of taps in the arsenic belt supply untreated groundwater',
    category: 'Water Supply', description:
      'The audit found Jal Jeevan Mission taps in the arsenic belt lack mandatory treatment infrastructure.',
    severity: 'Critical', published: '2026-08-02', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/kolkata/west-bengal-arsenic-belt-cag-report-untreated-tap-water-jal-jeevan-mission-10814688',
    evidence: 'Audit data on untreated supply in arsenic-affected districts.',
    precision: 'District',
  },
  {
    id: 'IND-WB-007', state: 'West Bengal', district: 'Kolkata', locality: 'Sovabazar',
    title: 'Sovabazar pipe burst and road subsidence near Metro station',
    category: 'Water Supply', description:
      'A pipe burst waterlogged Chittaranjan Avenue and caused road subsidence, adding to water scarcity and traffic disruption in north-central Kolkata.',
    severity: 'Medium', published: '2026-12-02', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/kolkata/fresh-north-kolkata-water-worry-after-sovabazar-pipe-burst/articleshow/136387424.cms',
    evidence: 'Report on the burst, subsidence and service disruption.',
    precision: 'Locality',
  },
  {
    id: 'IND-WB-008', state: 'West Bengal', district: null,
    title: 'About 370 medical officers absent from government hospitals for months',
    category: 'Healthcare', description:
      'The health department plans show-cause notices after finding around 370 medical officers absent for months amid an acute doctor shortage.',
    severity: 'High', published: '2026-12-09', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/west-bengal/2026/Dec/09/around-370-medical-officers-in-bengal-government-healthcare-facilities-found-absent-for-months',
    evidence: 'Departmental finding of long absences and the planned action.',
    precision: 'State',
  },
]
