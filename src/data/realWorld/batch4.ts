import type { RawRealIssue } from './schema'

/** Batch 4: Andhra Pradesh, Telangana, Karnataka, Kerala, Tamil Nadu. */
export const batch4: RawRealIssue[] = [
  // Andhra Pradesh
  {
    id: 'IND-AP-001', state: 'Andhra Pradesh', district: 'Tirupati', locality: 'Tirumala',
    title: 'El Nino threat to Tirumala drinking water supply',
    category: 'Water Supply', description:
      'With the Kalyani dam at 14.9%, authorities proposed a second pipeline to secure Tirumala’s drinking water supply.',
    severity: 'High', published: '2026-11-30', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/andhra-pradesh/2026/Nov/30/el-nino-puts-tirumala-water-supply-in-focus',
    evidence: 'Reservoir level and the proposed second pipeline.',
    precision: 'Locality',
  },
  {
    id: 'IND-AP-002', state: 'Andhra Pradesh', district: 'Visakhapatnam', locality: 'Madhurawada',
    title: 'Residents flag poor roads, drains and garbage before municipal polls',
    category: 'Roads', description:
      'Residents reported roads dug up by the electricity department and left with rubble and slush, along with drainage and garbage problems.',
    severity: 'High', published: '2026-10-16', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/andhra-pradesh/residents-in-visakhapatnams-madhurawada-flag-poor-roads-drains-ahead-of-gvmc-polls/article71593517.ece',
    evidence: 'Locality-level civic complaints ahead of the municipal election.',
    precision: 'Locality',
  },
  {
    id: 'IND-AP-003', state: 'Andhra Pradesh', district: 'Visakhapatnam', locality: 'One Town',
    title: 'Pollution, sanitation and drainage plague Vizag South Zone',
    category: 'Pollution', description:
      'Moderate rain floods drains and residents report persistent air pollution and poor sanitation in the south zone.',
    severity: 'High', published: '2026-10-21', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Visakhapatnam/pollution-poor-sanitation-continue-to-plague-vizags-south-zone/article71608335.ece',
    evidence: 'Locality reporting on pollution, sanitation and flooding.',
    precision: 'Locality',
  },
  {
    id: 'IND-AP-004', state: 'Andhra Pradesh', district: 'NTR', locality: 'Vijayawada',
    title: 'Sanitary inspector shortage hits Vijayawada sanitation',
    category: 'Sanitation', description:
      'After divisions rose from 64 to 86, some divisions have one sanitary inspector for two or more areas, the council was told.',
    severity: 'Medium', published: '2026-12-11', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/andhra-pradesh/shortage-of-sanitary-inspectors-dominates-first-vijayawada-council-meeting-under-nda/article71801126.ece',
    evidence: 'Council discussion of the inspector-to-division ratio.',
    precision: 'City',
  },
  {
    id: 'IND-AP-005', state: 'Andhra Pradesh', district: 'Konaseema',
    title: 'Cyclone Arnab destroys power network in coastal Andhra',
    category: 'Electricity', description:
      'The energy minister reported Rs 500 crore of power sector damage, with supply restored in 4,765 of 5,400 affected villages.',
    severity: 'High', published: '2026-10-29', updated: '2026-11-06', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/andhra-pradesh/power-sector-suffers-500-crore-damage-due-to-cyclone-arnab-says-minister/article71641231.ece',
    evidence: 'Official damage estimate and village restoration counts.',
    precision: 'District',
  },
  {
    id: 'IND-AP-006', state: 'Andhra Pradesh', district: 'Tirupati', locality: 'Tilak Road',
    title: 'Garbage-choked drains in Tirupati temple city',
    category: 'Waste Management', description:
      'Residents keep dumping garbage into drains that the corporation clears repeatedly, leaving them choked.',
    severity: 'Medium', published: '2026-10-06', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/andhra-pradesh/official-apathy-and-civic-indifference-blamed-for-garbage-filled-drains-in-tirupati/article71550641.ece',
    evidence: 'Reporting on repeated drain clearing and continued dumping.',
    precision: 'Locality',
  },
  {
    id: 'IND-AP-007', state: 'Andhra Pradesh', district: 'Guntur', locality: 'Old Guntur',
    title: 'Mondigate drainage revamp planned for 50,000 families',
    category: 'Sanitation', description:
      'A drainage upgrade is planned to raise discharge capacity to 50,000 litres after four to five decades without renewal.',
    severity: 'Medium', published: '2026-08-14', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/andhra-pradesh/mondigate-drainage-revamp-to-benefit-50000-families-in-old-guntur/article71344740.ece',
    evidence: 'Project details, beneficiary count and the age of the existing system.',
    precision: 'Locality',
  },
  {
    id: 'IND-AP-008', state: 'Andhra Pradesh', district: 'East Godavari', locality: 'Kovvur',
    title: 'Drainage deficits leave Godavari towns waterlogged',
    category: 'Rural Infrastructure', description:
      'Kovvur needs 126 km of drains but has 83.97 km, and the pending project leaves three municipalities exposed to waterlogging.',
    severity: 'Medium', published: '2026-10-26', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/andhra-pradesh/2026/Oct/26/drainage-deficits-plague-three-municipalities-in-ap',
    evidence: 'Required versus existing drain length and the stalled project.',
    precision: 'City',
  },

  // Telangana
  {
    id: 'IND-TS-001', state: 'Telangana', district: 'Hyderabad',
    title: 'Hyderabad braces for a severe drinking water crisis',
    category: 'Water Supply', description:
      'Officials warn the shortfall may exceed 60 MGD and supply may drop to once in three days as reservoir storage falls.',
    severity: 'Critical', published: '2026-12-04', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/explainers/2026/Dec/04/why-hyderabad-faces-a-looming-water-shortage',
    evidence: 'Explainer with demand-supply gap and projected supply schedule.',
    precision: 'City',
  },
  {
    id: 'IND-TS-002', state: 'Telangana', district: 'Hyderabad', locality: 'Banjara Hills',
    title: 'Manjeera pipeline rupture floods Road No. 3',
    category: 'Water Supply', description:
      'Soil testing for a flyover damaged the Manjeera pipeline, wasting drinking water and flooding a main road.',
    severity: 'Medium', published: '2026-12-02', source: 'Telangana Today',
    url: 'https://telanganatoday.com/soil-testing-damages-manjeera-pipeline',
    evidence: 'Cause of the rupture and the resulting water loss.',
    precision: 'Locality',
  },
  {
    id: 'IND-TS-003', state: 'Telangana', district: 'Rangareddy', locality: 'Saroornagar',
    title: 'Lake restoration follows encroachment that halved its area',
    category: 'Land', description:
      'The full tank level area of Saroornagar lake shrank from 150.8 acres to 71.2 acres before restoration began.',
    severity: 'Medium', published: '2026-12-02', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Hyderabad/hyderabads-saroornagar-lake-restoration-in-1-year-encroachments-shrunk-1508-acre-ftl-to-712-acres/article71768773.ece',
    evidence: 'Official lake area figures before and after encroachment.',
    precision: 'Locality',
  },
  {
    id: 'IND-TS-004', state: 'Telangana', district: 'Rangareddy',
    title: 'Four municipal waste processing sites stuck in litigation',
    category: 'Waste Management', description:
      'Nineteen filings since 2021 have delayed waste processing projects across 782 acres.',
    severity: 'High', published: '2026-11-09', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/hyderabad/19-filings-in-five-years-yet-ghmcs-four-waste-processing-sites-remain-stuck-in-legal-battles/articleshow/135691951.cms',
    evidence: 'Court filing counts, land area and project delays.',
    precision: 'City',
  },
  {
    id: 'IND-TS-005', state: 'Telangana', district: 'Hyderabad',
    title: 'AI surveillance and signal-free corridors drive traffic reforms',
    category: 'Traffic', description:
      'Authorities are trialling signal-free corridors, extra lanes and one-way sections, backed by camera surveillance, to cut congestion.',
    severity: 'Medium', published: '2026-12-02', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Hyderabad/ai-surveillance-stricter-checks-drive-hyderabad-traffic-reforms/article71770124.ece',
    evidence: 'Details of the traffic measures and surveillance rollout.',
    precision: 'City',
  },
  {
    id: 'IND-TS-006', state: 'Telangana', district: null,
    title: 'Academics sleep in schools to flag infrastructure gaps',
    category: 'Education', description:
      'A commission proposed a Rs 31,600 crore six-phase school infrastructure upgrade after academics camped in schools to document conditions.',
    severity: 'Medium', published: '2026-10-14', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/telangana/why-did-academics-and-activists-sleep-in-telangana-schools-explainer/article71582312.ece',
    evidence: 'Documented school conditions and the proposed investment.',
    precision: 'State',
  },
  {
    id: 'IND-TS-007', state: 'Telangana', district: 'Hyderabad',
    title: 'School zones fail road safety audit as minors are injured',
    category: 'Public Safety', description:
      'About 90% of schools lack speed signage, and the city recorded 128 accidents involving minors in a year.',
    severity: 'High', published: '2026-06-19', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/telangana/roads-around-schools-fail-safety-test-as-hyderabad-records-128-accidents-involving-minors-this-year/article71121814.ece',
    evidence: 'Safety audit findings and the minor accident count.',
    precision: 'City',
  },
  {
    id: 'IND-TS-008', state: 'Telangana', district: 'Medchal-Malkajgiri', locality: 'Alwal',
    title: 'Garbage transfer station to move off graveyard land',
    category: 'Waste Management', description:
      'After a five-year residents’ campaign, two acres were allotted to relocate a transfer station from graveyard land.',
    severity: 'Low', published: '2026-12-06', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/telangana/residents-movement-secures-two-acres-for-relocating-garbage-transfer-station-from-graveyard/article71783761.ece',
    evidence: 'Land allotment and the duration of the residents’ campaign.',
    precision: 'Locality',
  },

  // Karnataka
  {
    id: 'IND-KA-001', state: 'Karnataka', district: 'Bengaluru Urban', locality: 'Dasarahalli',
    title: 'North City Corporation replaces garbage contractors',
    category: 'Waste Management', description:
      'Contractors were replaced in three wards and monitoring stepped up, with bulk waste compliance still uneven.',
    severity: 'Medium', published: '2026-12-11', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/bangalore/bengaluru-north-city-corporation-replaces-waste-contractors-steps-up-monitoring-of-garbage-collection/article71804511.ece',
    evidence: 'Ward-level contract changes and compliance findings.',
    precision: 'City',
  },
  {
    id: 'IND-KA-002', state: 'Karnataka', district: 'Bengaluru Urban',
    title: 'CAG flags untreated sewage flowing into Bengaluru lakes',
    category: 'Sanitation', description:
      'The audit found 340 MLD of untreated sewage discharged daily and no treatment plant operational by 2025 under the project.',
    severity: 'High', published: '2026-12-11', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/bangalore/bengaluru-water-project-falls-short-on-sewerage-goals-audit-finds/article71803379.ece',
    evidence: 'Audit figures on untreated discharge and missed treatment milestones.',
    precision: 'City',
  },
  {
    id: 'IND-KA-003', state: 'Karnataka', district: 'Bengaluru Urban',
    title: 'Poor families pay Rs 3,000 a month for drinking water',
    category: 'Water Supply', description:
      'An audit found 1,470 MLD supplied against 2,100 MLD demand, forcing poor households to buy tanker water.',
    severity: 'High', published: '2026-11-03', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/karnataka/audit-flags-3000-monthly-drinking-water-burden-on-poor-families-in-bengaluru/article71659652.ece',
    evidence: 'Demand-supply gap and household spending from the audit.',
    precision: 'City',
  },
  {
    id: 'IND-KA-004', state: 'Karnataka', district: 'Bengaluru Urban', locality: 'Lower Agaram Road',
    title: 'Unsafe civic work site turns road into an accident hazard',
    category: 'Roads', description:
      'White-topping and utility works left a key southeast Bengaluru route unsafe for riders and pedestrians.',
    severity: 'Medium', published: '2026-11-04', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/bangalore/bengaluru-poorly-maintained-civic-work-site-turns-lower-agaram-road-into-accident-hazard/article71661752.ece',
    evidence: 'Site inspection details and the hazards reported.',
    precision: 'Locality',
  },
  {
    id: 'IND-KA-005', state: 'Karnataka', district: 'Bengaluru Urban',
    title: 'Rs 2,165 crore spent on drains while waterlogging persists',
    category: 'Flooding', description:
      'Civic bodies spent Rs 2,165 crore on drain and footpath maintenance since April 2023, yet work is pending on 42.82% of stormwater drains.',
    severity: 'High', published: '2026-12-09', updated: '2026-12-10', source: 'Deccan Herald',
    url: 'https://www.deccanherald.com/india/karnataka/bengaluru/bengaluru-civic-bodies-spend-rs-216506-cr-on-maintenance-repair-of-drains-and-footpaths-since-april-2023-4248596',
    evidence: 'Spending totals and the share of drains awaiting maintenance.',
    precision: 'City',
  },
  {
    id: 'IND-KA-006', state: 'Karnataka', district: 'Mysuru',
    title: 'Ageing underground drainage tops Mysuru civic complaints',
    category: 'Sanitation', description:
      'Clogged drains, sewage entering houses and poor road restoration after drainage work dominated a civic phone-in.',
    severity: 'High', published: '2026-12-03', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/karnataka/ugd-woes-waste-dumping-top-public-grievances-at-mcc-phone-in/article71773712.ece',
    evidence: 'Grievance categories and specific drainage failures.',
    precision: 'City',
  },
  {
    id: 'IND-KA-007', state: 'Karnataka', district: 'Dakshina Kannada', locality: 'Mangaluru',
    title: 'Mangaluru overhauls treatment plants to stop river pollution',
    category: 'Pollution', description:
      'The corporation is adding secondary treatment to two plants pending a Rs 1,250 crore drainage rehabilitation.',
    severity: 'Medium', published: '2026-08-13', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Mangalore/mangaluru-city-corporation-to-overhaul-two-sewage-treatment-plants-to-prevent-sewage-flow-into-rivers/article71341055.ece',
    evidence: 'Plant upgrades and the scale of pending rehabilitation.',
    precision: 'City',
  },
  {
    id: 'IND-KA-008', state: 'Karnataka', district: 'Bengaluru Urban',
    title: 'Wrong parking menace persists despite record enforcement',
    category: 'Traffic', description:
      'Police booked 10.99 lakh wrong-parking cases by August 2026, including 1.16 lakh on footpaths, yet the problem continues.',
    severity: 'Medium', published: '2026-09-20', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/bangalore/bengaluru-traffic-police-books-record-1099-lakh-wrong-parking-cases-yet-menace-continues-to-haunt-bengaluru/article71487713.ece',
    evidence: 'Enforcement counts against continued obstruction.',
    precision: 'City',
  },

  // Kerala
  {
    id: 'IND-KL-001', state: 'Kerala', district: 'Ernakulam', locality: 'Kochi',
    title: 'Kochi tail-end areas parched as the water crisis deepens',
    category: 'Water Supply', description:
      'Over 100 houses are affected and households spend Rs 800 to Rs 1,000 a week on tanker water.',
    severity: 'High', published: '2026-10-14', updated: '2026-10-17', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/kochis-tail-end-areas-parched-as-water-crisis-deepens/article71574477.ece',
    evidence: 'Household counts and weekly tanker spending.',
    precision: 'City',
  },
  {
    id: 'IND-KL-002', state: 'Kerala', district: 'Ernakulam', locality: 'Brahmapuram',
    title: 'Deadlock over Brahmapuram biomedical waste plant drags on',
    category: 'Waste Management', description:
      'The corporation insists on a fresh public-private agreement before permitting the plant to resume.',
    severity: 'Medium', published: '2026-12-11', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/deadlock-over-brahmapuram-biomedical-waste-plant-drag-on/article71803434.ece',
    evidence: 'Contract dispute and the plant’s non-operation.',
    precision: 'Locality',
  },
  {
    id: 'IND-KL-003', state: 'Kerala', district: 'Ernakulam, Kollam, Alappuzha, Kottayam',
    title: 'Over 720 illegal outlets discharge untreated sewage into waterbodies',
    category: 'Pollution', description:
      'Local government inspections found more than 720 outlets discharging untreated sewage in four districts.',
    severity: 'High', published: '2026-09-16', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/nearly-720-illegal-outlets-found-discharging-untreated-sewage-into-water-bodies-in-four-keralam-districts/article71471390.ece',
    evidence: 'Inspection count across four districts.',
    precision: 'State',
  },
  {
    id: 'IND-KL-004', state: 'Kerala', district: 'Ernakulam', locality: 'Kochi',
    title: 'Nearly 2,000 defunct public taps cost the corporation Rs 4 crore a year',
    category: 'Water Supply', description:
      'Of 5,358 public taps, 1,995 are non-functional, yet the corporation pays the water authority annually.',
    severity: 'Medium', published: '2026-11-19', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/kochi-corporation-spends-over-4-crore-a-year-on-nearly-2000-defunct-public-taps/article71716185.ece',
    evidence: 'Tap counts and annual payments.',
    precision: 'City',
  },
  {
    id: 'IND-KL-005', state: 'Kerala', district: 'Thiruvananthapuram',
    title: 'High Court orders expert panel on alum in drinking water',
    category: 'Water Supply', description:
      'The court ordered a panel to assess the health effects of excess alum and bleaching powder in the city supply.',
    severity: 'High', published: '2026-12-04', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/keralam-hc-orders-panel-to-look-into-effects-of-high-quantity-of-alum-and-bleaching-powder-in-drinking-water/article71777576.ece',
    evidence: 'Court order and the treatment chemical concern.',
    precision: 'City',
  },
  {
    id: 'IND-KL-006', state: 'Kerala', district: 'Ernakulam', locality: 'Kalamassery',
    title: 'No land, no funds: waste menace spills into Kochi suburbs',
    category: 'Waste Management', description:
      'Kalamassery, Thrikkakara, Tripunithura, Maradu and Eloor face a growing waste problem without land or funds for processing.',
    severity: 'High', published: '2026-12-09', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/cities/kochi/2026/Dec/09/no-land-no-fund-waste-menace-threatens-to-spill-over-in-kochi-suburbs',
    evidence: 'Affected municipalities and the stated land and funding constraints.',
    precision: 'City',
  },
  {
    id: 'IND-KL-007', state: 'Kerala', district: 'Ernakulam', locality: 'Kaloor',
    title: 'Illegal pumping and contamination hit Kochi water supply',
    category: 'Water Supply', description:
      'Unauthorised connections, motor pumps and ageing pipelines are affecting supply in two city regions.',
    severity: 'Medium', published: '2026-12-02', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/water-scarcity-illegal-drawing-from-pipelines-and-contamination-affecting-water-supply-in-two-major-city-regions/article71765928.ece',
    evidence: 'Reported causes of supply loss and contamination.',
    precision: 'Locality',
  },
  {
    id: 'IND-KL-008', state: 'Kerala', district: 'Ernakulam', locality: 'Kochi',
    title: 'Over 60,000 Kochi houses to get sewage connections',
    category: 'Sanitation', description:
      'A four-year project will connect 45,040 corporation households and others to a comprehensive sewage treatment system.',
    severity: 'Medium', published: '2026-12-09', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/kerala/over-60000-houses-in-kochi-to-be-connected-to-comprehensive-sewage-treatment-system/article71791250.ece',
    evidence: 'Connection targets and project timeline.',
    precision: 'City',
  },

  // Tamil Nadu
  {
    id: 'IND-TN-001', state: 'Tamil Nadu', district: 'Chennai',
    title: 'Chennai races to repair 14,942 potholes',
    category: 'Roads', description:
      'The corporation reported 10,863 of 14,942 potholes fixed while stormwater drain works remain pending.',
    severity: 'Medium', published: '2026-12-05', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/chennai/10863-of-14942-potholes-fixed-across-city-says-chennai-corporation/article71778014.ece',
    evidence: 'Corporation figures on potholes repaired and pending drain work.',
    precision: 'City',
  },
  {
    id: 'IND-TN-002', state: 'Tamil Nadu', district: 'Chennai',
    title: 'Metrowater cuts supply and moves to alternate-day distribution',
    category: 'Water Supply', description:
      'Supply was cut to 943.68 MLD with reservoirs at 36% capacity, and distribution moved to alternate days.',
    severity: 'High', published: '2026-12-10', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/chennai/chennai-metrowater-implements-alternate-day-water-supply-with-revised-distribution-hours/article71799523.ece',
    evidence: 'Supply volume, reservoir storage and the revised schedule.',
    precision: 'City',
  },
  {
    id: 'IND-TN-003', state: 'Tamil Nadu', district: 'Chennai', locality: 'Royapuram',
    title: 'Corporation clears 45 tonnes of waste and fines 669 shops',
    category: 'Waste Management', description:
      'Waste was removed from 417 corporation schools and shops were fined for missing segregation bins.',
    severity: 'Medium', published: '2026-12-12', source: 'DT Next',
    url: 'https://www.dtnext.in/news/chennai/45-metric-tonne-waste-cleared-from-417-chennai-corporation-schools-669-shops-fined-for-poor-waste-segregation',
    evidence: 'Cleared tonnage, site counts and enforcement numbers.',
    precision: 'City',
  },
  {
    id: 'IND-TN-004', state: 'Tamil Nadu', district: 'Chennai', locality: 'Arcot Road',
    title: 'Chennai Metro Phase II misses its deadline again',
    category: 'Public Transport', description:
      'Six stations on the Poonamallee-Vadapalani stretch will now open in March 2027 instead of the planned date.',
    severity: 'Medium', published: '2026-10-28', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/chennai/chennai-metro-rail-misses-deadline-yet-again-6-stations-on-arcot-road-to-open-in-march-2027/article71636262.ece',
    evidence: 'Station count and the revised opening date.',
    precision: 'Locality',
  },
  {
    id: 'IND-TN-005', state: 'Tamil Nadu', district: 'Chennai', locality: 'Adyar',
    title: 'Sewage pollution chokes the Adyar and Cooum rivers',
    category: 'Pollution', description:
      'Cooum biochemical oxygen demand reaches 69 mg/L, and a modular treatment plant is planned near the canal.',
    severity: 'High', published: '2026-06-19', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/chennai/wrd-partners-with-ngos-to-build-treatment-plant-for-curbing-sewage-pollution-in-adyar/article71122187.ece',
    evidence: 'Measured pollution levels and the planned treatment response.',
    precision: 'City',
  },
  {
    id: 'IND-TN-006', state: 'Tamil Nadu', district: 'Tirunelveli', locality: 'Palayamkottai',
    title: 'Underground drainage work leaves Tirunelveli roads unsafe',
    category: 'Roads', description:
      'Potholes become trenches after rain, and drainage work running since 2020 has left roads in poor condition.',
    severity: 'High', published: '2026-12-02', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Madurai/no-roads-are-safe-in-tirunelveli-and-palayamkottai/article71769571.ece',
    evidence: 'Road condition reporting and the duration of drainage works.',
    precision: 'City',
  },
  {
    id: 'IND-TN-007', state: 'Tamil Nadu', district: 'Tirunelveli',
    title: 'Corporation evicts structures blocking canal flow',
    category: 'Flooding', description:
      'Encroachments blamed for 2023 flooding face eviction, including a commercial complex obstructing rainwater flow.',
    severity: 'Medium', published: '2026-10-21', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Madurai/corporation-cracks-whip-against-illegal-structures-on-canals-obstructing-flow-of-rainwater/article71607522.ece',
    evidence: 'Eviction action and the flooding context.',
    precision: 'City',
  },
  {
    id: 'IND-TN-008', state: 'Tamil Nadu', district: 'Coimbatore',
    title: '450 recharge structures planned to cut water stagnation',
    category: 'Flooding', description:
      'Low-lying areas lack stormwater drains, so the city plans more than 450 recharge structures to cut stagnation.',
    severity: 'Medium', published: '2026-12-09', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/cities/Coimbatore/over-450-rainwater-harvesting-structures-planned-across-coimbatore/article71796028.ece',
    evidence: 'Structure count and the drainage gap described.',
    precision: 'City',
  },
]
