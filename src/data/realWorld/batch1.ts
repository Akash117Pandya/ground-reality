import type { RawRealIssue } from './schema'

/** Batch 1: Rajasthan, Gujarat, Maharashtra, Madhya Pradesh, Goa. */
export const batch1: RawRealIssue[] = [
  // Rajasthan
  {
    id: 'IND-RJ-001', state: 'Rajasthan', district: 'Jodhpur',
    title: 'Unabated pollution of the Jojari-Bandi-Luni river system',
    category: 'Pollution', description:
      'The Supreme Court rebuked the State for not complying with directions to curb pollution in the Jojari-Bandi-Luni river system and warned of environmental compensation.',
    severity: 'Critical', published: '2026-12-10', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/complete-paralysis-supreme-court-pulls-up-rajasthan-over-jojari-river-pollution-warns-of-environmental-compensation/article71800044.ece',
    evidence: 'Records the December 10, 2026 hearing, the court’s finding of administrative paralysis and the compensation warning.',
    precision: 'District',
  },
  {
    id: 'IND-RJ-002', state: 'Rajasthan', district: 'Aravalli belt districts',
    title: 'Illegal mining concentrated in Aravalli districts',
    category: 'Land', description:
      'Aravalli districts hold under 45% of mining leases but account for over 56% of illegal mining cases and more than 77% of related FIRs in the State.',
    severity: 'High', published: '2026-01-17', updated: '2026-11-06', source: 'The Hindu',
    url: 'https://www.thehindu.com/data/over-77-of-rajasthans-illegal-mining-firs-filed-in-aravalli-districts/article70514373.ece',
    evidence: 'Compares the Aravalli share of leases and output with its share of illegal mining cases and FIRs.',
    precision: 'State',
  },
  {
    id: 'IND-RJ-003', state: 'Rajasthan', district: 'Kotputli-Behror', locality: 'Syalodra',
    title: 'Mining dust linked to silicosis deaths in Aravalli villages',
    category: 'Pollution', description:
      'Residents say silicosis has claimed more than 50 lives from limestone mining and crusher dust, and the Aravalli panel skipped many affected villages in its field visits.',
    severity: 'High', published: '2026-09-20', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/breathing-in-death-how-mining-dust-in-the-aravallis-is-killing-residents/article71487568.ece',
    evidence: 'Documents silicosis deaths attributed to mining dust and the panel’s omission of affected villages.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-RJ-004', state: 'Rajasthan', district: 'Pali',
    title: 'Post-monsoon drinking water crisis: supply once in 96 hours',
    category: 'Water Supply', description:
      'Fourteen cities received piped water once every four days and Pali villages once in ten days, while the water utility claimed supply within 72 to 96 hours.',
    severity: 'Critical', published: '2026-10-15', source: 'Dainik Bhaskar (English)',
    url: 'https://www.bhaskarenglish.in/local/rajasthan/news/rajasthan-water-crisis-pali-shortage-drought-update-139376223.html',
    evidence: 'Statewide post-monsoon audit of supply frequency, reservoir levels and service norms, with Pali figures.',
    precision: 'District',
  },
  {
    id: 'IND-RJ-005', state: 'Rajasthan', district: 'Jaisalmer', locality: 'Pokaran',
    title: 'Months-long rural water failure; households buy tanker water',
    category: 'Rural Infrastructure', description:
      'Villages around Pokaran reported months without regular water as reservoirs and troughs ran dry, and alleged illegal connections on a supply pipeline.',
    severity: 'High', published: '2026-12-04', source: 'Rajasthan Patrika',
    url: 'https://www.patrika.com/en/jaisalmer-news/pokaran-rajasthan-water-crisis-villagers-buy-tanker-water-illegal-pipeline-connections-21123898',
    evidence: 'Locality account of dried reservoirs, private tanker dependence and alleged illegal pipeline connections.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-RJ-006', state: 'Rajasthan', district: null,
    title: 'CAG flags 70% Jal Jeevan Mission fund under-use and lab gaps',
    category: 'Water Supply', description:
      'A CAG audit found Rs 29,145.92 crore of Rs 41,414.24 crore unutilised, tap coverage at 49.61% and state labs able to test only 41 of 78 quality parameters.',
    severity: 'High', published: '2026-08-30', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/rajasthan/2026/Aug/30/uproar-erupts-after-cag-report-flags-lapses-in-rajasthan-jal-jeevan-mission',
    evidence: 'Reports CAG findings on fund utilisation, household tap coverage and laboratory testing capacity.',
    precision: 'State',
  },
  {
    id: 'IND-RJ-007', state: 'Rajasthan', district: 'Jaipur', locality: 'Jaipur city',
    title: 'Garbage accumulation persists despite 8,500 sanitation workers',
    category: 'Waste Management', description:
      'Jaipur Municipal Corporation failed to prevent garbage piling up at open depots and market stretches in November 2026 despite large sanitation resources.',
    severity: 'High', published: '2026-11-12', updated: '2026-11-13', source: 'The Times of India',
    url: 'http://timesofindia.indiatimes.com/city/jaipur/8500-sanitation-workers-1000-hoopers-yet-garbage-piles-up-across-jaipur/articleshow/135779589.cms',
    evidence: 'Documents deployed sanitation resources and continuing garbage accumulation at depots and markets.',
    precision: 'City',
  },
  {
    id: 'IND-RJ-008', state: 'Rajasthan', district: 'Jaipur', locality: 'Walled City',
    title: 'Uncovered drains and overflowing sewage choke Walled City lanes',
    category: 'Sanitation', description:
      'Uncovered drains, wastewater spillage and garbage in Chandpole and other Walled City lanes force pedestrians to walk through waste.',
    severity: 'Medium', published: '2026-11-30', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/jaipur/open-drains-garbage-choke-walled-city-lanes/articleshow/136302026.cms',
    evidence: 'Locality reporting on open drains, wastewater spillage and obstructed pedestrian movement.',
    precision: 'Locality',
  },
  {
    id: 'IND-RJ-009', state: 'Rajasthan', district: 'Jaipur', locality: 'Jal Mahal Lake',
    title: 'Sewage treatment shortfall pollutes Jaipur lakes and wetlands',
    category: 'Pollution', description:
      'Water department officials said treatment capacity falls far short of requirement, so untreated wastewater flows into lakes and wetlands including Jal Mahal Lake.',
    severity: 'High', published: '2026-07-14', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/jaipur/sewage-treatment-gap-fuels-pollution-of-waterbodies-in-jaipur/articleshow/132400339.cms',
    evidence: 'Officials quantify the treatment capacity gap and identify affected waterbodies.',
    precision: 'City',
  },
  {
    id: 'IND-RJ-010', state: 'Rajasthan', district: 'Jaipur', locality: 'Dravyavati riverfront',
    title: 'Garbage and foul odour return to Dravyavati riverfront',
    category: 'Waste Management', description:
      'Residents of Mansarovar and Hasanpura report returning garbage and stench at the riverfront while the development authority says the system works.',
    severity: 'Medium', published: '2026-08-08', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/jaipur/garbage-foul-odour-return-to-dravyavati-riverfront/articleshow/133058850.cms',
    evidence: 'Resident complaints set against the development authority’s claim of a functioning system.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-RJ-011', state: 'Rajasthan', district: 'Tonk', locality: 'Fatehpurpura',
    title: 'Tap connections without drainage leave village lanes waterlogged',
    category: 'Sanitation', description:
      'Households received tap connections but no lined drains for greywater, so wastewater spreads across lanes and creates mosquito breeding.',
    severity: 'Medium', published: '2026-12-10', source: 'Rajasthan Patrika',
    url: 'https://www.patrika.com/tonk-news/tonk-water-connections-no-drainage-streets-flooded-prt-21171249',
    evidence: 'Villagers describe tap connections installed without drainage, waterlogged lanes and accident risk.',
    precision: 'Locality', confidence: 'Medium',
  },
  {
    id: 'IND-RJ-012', state: 'Rajasthan', district: null,
    title: 'About 1.5 lakh teacher posts vacant; 7,200 single-teacher schools',
    category: 'Education', description:
      'Against 7.93 lakh teachers, Rajasthan has about 1.5 lakh vacant posts and roughly 7,200 single-teacher schools, teachers’ associations say.',
    severity: 'High', published: '2026-09-04', source: 'The Federal',
    url: 'http://thefederal.com/the-federal-special/teachers-day-cjp-rajasthan-school-students-255627',
    evidence: 'Official-scale figures for teacher posts and schools, with union statements on staffing shortfalls.',
    precision: 'State', confidence: 'Medium',
  },
  {
    id: 'IND-RJ-013', state: 'Rajasthan', district: 'Kota, Barmer, Jaisalmer, Jhalawar',
    title: 'Dilapidated school buildings and schools without buildings',
    category: 'Education', description:
      'A field check found a Kota school running from parking kiosks and tin sheds, 61 ruined buildings in one district, and classes still held in a farmer’s home where a roof collapse killed seven children in 2025.',
    severity: 'Critical', published: '2026-08-31', event: '2025-07-01', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/india/no-roofs-no-toilets-no-teachers-toi-check-finds-minuses-in-rajasthan-govt-schools/articleshow/133639423.cms',
    evidence: 'District-level findings on unsafe or missing school buildings and the unrebuilt Piplodi school.',
    precision: 'District',
  },
  {
    id: 'IND-RJ-014', state: 'Rajasthan', district: null,
    title: 'Graduate unemployment at 33% as young workers shift to farm work',
    category: 'Employment', description:
      'A youth opportunity study found 33% unemployment among graduates, 47 of every 100 working youth in agriculture and falling real earnings.',
    severity: 'High', published: '2026-09-09', event: '2026-09-08', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/rajasthan/call-to-create-adequate-jobs-in-rajasthan-as-youth-eager-to-work/article71443022.ece',
    evidence: 'Reports the study’s graduate unemployment rate, agricultural share and median monthly earnings.',
    precision: 'State',
  },
  {
    id: 'IND-RJ-015', state: 'Rajasthan', district: 'Jaipur', locality: 'Jaipur city',
    title: 'Declining city bus fleet pushes commuters to autos and app cabs',
    category: 'Public Transport', description:
      'A shrinking Jaipur bus fleet pushed commuters to autos and app cabs; the State flagged off 876 electric buses across eight cities in June 2026.',
    severity: 'Medium', published: '2026-06-20', event: '2026-06-20', updated: '2026-10-24', source: 'The Hindu BusinessLine',
    url: 'https://www.thehindubusinessline.com/news/national/rajasthan-begins-public-transport-overhaul-as-cm-flags-off-876-electric-buses-across-eight-cities/article71126257.ece',
    evidence: 'Explains the bus fleet decline and the phased electric bus rollout across nine cities.',
    precision: 'City',
  },

  // Gujarat
  {
    id: 'IND-GJ-001', state: 'Gujarat', district: 'Ahmedabad', locality: 'Ghatlodia',
    title: 'Contaminated drinking water sickens at least 50 in Ghatlodia',
    category: 'Water Supply', description:
      'At least 50 people fell sick and seven were hospitalised after drinking contaminated water, prompting door-to-door surveys and medical teams.',
    severity: 'High', published: '2026-06-04', event: '2026-06-04', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/gujarat/ahmedabad-water-contamination-7-remain-hospitalised-union-minister-shah-reviews-situation/article71061391.ece',
    evidence: 'Reports the contamination incident, hospitalisations, municipal surveys and ministerial review.',
    precision: 'Locality',
  },
  {
    id: 'IND-GJ-002', state: 'Gujarat', district: 'Ahmedabad', locality: 'Pirana',
    title: 'Ahmedabad PM10 above national standard for seven months',
    category: 'Air Quality', description:
      'PM10 peaked at 152.68 µg/m³ in November 2025 and was still 111.68 µg/m³ in May 2026, with the Pirana station at 219 µg/m³.',
    severity: 'High', published: '2026-06-08', updated: '2026-08-14', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/ahmedabad/dust-fails-to-settle-for-seven-months-straight-in-ahmedabad/articleshow/131596140.cms',
    evidence: 'Station-wise PM10 series showing sustained exceedances against the national standard.',
    precision: 'City',
  },
  {
    id: 'IND-GJ-003', state: 'Gujarat', district: 'Ahmedabad', locality: 'Sabarmati Riverfront',
    title: 'Unregistered bulk waste generators and missing AQI sensor data',
    category: 'Waste Management', description:
      'A municipal review found only 5,399 of 5,848 bulk waste generators registered and no four-bin collection along the Sabarmati Riverfront.',
    severity: 'Medium', published: '2026-10-21', source: 'Gujarat Samachar (English)',
    url: 'https://english.gujaratsamachar.com/news/ahmedabad/ahmedabad-amc-dengue-aqi-sensors-waste-management-review-19358726730',
    evidence: 'Reports municipal review findings on registration, sensor data gaps and segregation failures.',
    precision: 'City', confidence: 'Medium',
  },
  {
    id: 'IND-GJ-004', state: 'Gujarat', district: 'Ahmedabad', locality: 'Bopal-Ghuma',
    title: '22 inches of rain leave Bopal-Ghuma waterlogged for three days',
    category: 'Flooding', description:
      'After the July 23-24, 2026 rain, Bopal-Ghuma stayed under water for nearly three days, affecting about 30,000 people in over 30 societies.',
    severity: 'High', published: '2026-07-30', event: '2026-07-23', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/ahmedabad/rain-ahmedabad-bopal-ghuma-waterlogged-three-days-10809964',
    evidence: 'On-ground account of three-day inundation and the planning and development-right causes cited.',
    precision: 'Locality',
  },
  {
    id: 'IND-GJ-005', state: 'Gujarat', district: 'Ahmedabad', locality: 'Vasna Barrage',
    title: 'Silt cuts Sabarmati storage capacity, worsening waterlogging',
    category: 'Flooding', description:
      'Officials say storage capacity has declined for a decade as silt accumulates; a high barrage level coincided with waterlogging in eight areas and over 200 complaints.',
    severity: 'High', published: '2026-09-21', event: '2026-09-18', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/ahmedabad/silt-chokes-sabarmatis-capacity-raises-waterlogging-risk/articleshow/134396498.cms',
    evidence: 'Documents capacity loss from silt and links barrage levels to recurrent city waterlogging.',
    precision: 'City',
  },
  {
    id: 'IND-GJ-006', state: 'Gujarat', district: 'Surat', locality: 'Mithi and Bhedwad creeks',
    title: 'Creek encroachment behind Surat’s fatal July 2026 flood',
    category: 'Flooding', description:
      'Surat’s worst flood of the season on July 7-8 followed creek swelling that officials attribute to haphazard development after the 2006 city expansion.',
    severity: 'Critical', published: '2026-07-27', event: '2026-07-07', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/ahmedabad/gujarat-hardlook-surats-creeks-a-flood-of-challenges-10805060',
    evidence: 'Explains the creek system, the flooding, casualties and official attribution to unplanned development.',
    precision: 'City',
  },
  {
    id: 'IND-GJ-007', state: 'Gujarat', district: 'Valsad', locality: 'Vapi',
    title: 'South Gujarat deluge: 1,200 rescued and 300 roads closed',
    category: 'Disaster Management', description:
      'Torrential rain on July 23, 2026 submerged vehicles in Vapi, required at least 1,200 rescues, closed more than 300 roads and disrupted bus services and power.',
    severity: 'Critical', status: 'Resolved', published: '2026-07-23', event: '2026-07-23', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/gujarat/gujarat-rains-red-alert-assistance-cm-review/article71257334.ece',
    evidence: 'Contemporaneous report of rescue numbers, road closures and transport and power disruption.',
    precision: 'District',
  },
  {
    id: 'IND-GJ-008', state: 'Gujarat', district: null,
    title: '21,480 potholes, 1,500 km of broken roads and 133 bridges shut',
    category: 'Roads', description:
      'As the 2025 monsoon set in, Gujarat recorded 21,480 potholes and nearly 133 closed bridges, after the Gambhira bridge collapse killed 21 people.',
    severity: 'Critical', published: '2025-07-26', event: '2025-07-09', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/ahmedabad/gujarat-hardlook-bumpy-road-to-progress-states-quest-to-fix-its-infra-10152085',
    evidence: 'State data on potholes, damaged road length, closed bridges and the bridge collapse death toll.',
    precision: 'State',
  },
  {
    id: 'IND-GJ-009', state: 'Gujarat', district: 'Saurashtra districts',
    title: 'Reservoir stocks down 28.9% and four districts declared scarcity-hit',
    category: 'Water Supply', description:
      'Nineteen monitored reservoirs held 12 BCM on December 3, 2026 against 16.9 BCM a year earlier, and municipal corporations were asked for contingency plans.',
    severity: 'High', published: '2026-12-07', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/ahmedabad/times-dhandho-gujarats-industrial-growth-faces-a-water-test/articleshow/136508445.cms',
    evidence: 'Reservoir storage comparison, scarcity declarations and the demand for municipal water plans.',
    precision: 'State',
  },
  {
    id: 'IND-GJ-010', state: 'Gujarat', district: 'Ahmedabad',
    title: 'Dengue cases cross 2,105 in Ahmedabad, surpassing all of 2025',
    category: 'Healthcare', description:
      'Municipal health data show 2,105 dengue cases by December 7, 2026 against 1,591 in all of 2025, and antimalarial sales rose 30% year on year.',
    severity: 'High', published: '2026-12-11', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/ahmedabad/anti-malarial-drug-sales-surge-30-in-gujarat/articleshow/136634744.cms',
    evidence: 'Year-on-year dengue case counts and antimalarial sales growth for Gujarat.',
    precision: 'City',
  },
  {
    id: 'IND-GJ-011', state: 'Gujarat', district: null,
    title: 'Chandipura virus outbreak: 225 suspected cases and 25 deaths',
    category: 'Healthcare', description:
      'Gujarat recorded 225 suspected Chandipura cases from June 30, 2026, with 39 laboratory-confirmed and 25 deaths among confirmed patients, all children.',
    severity: 'Critical', published: '2026-08-05', event: '2026-06-30', updated: '2026-08-12', source: 'Press Information Bureau',
    sourceType: 'Official',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2294690&lang=1&reg=3',
    evidence: 'PIB records the national outbreak response team deployment; WHO records case and death counts.',
    precision: 'State',
  },
  {
    id: 'IND-GJ-012', state: 'Gujarat', district: null,
    title: 'Highest factory-fatality burden in India: 2,282 deaths in ten years',
    category: 'Industry', description:
      'Labour Ministry data show Gujarat reported 2,282 fatal factory injuries from 2015 to 2024, 20.7% of the national total and the highest in each year.',
    severity: 'Critical', published: '2026-08-04', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/story/states/gujarat/2026/Aug/04/gujarat-witnesses-heaviest-factory-fatality-burden-with-2282-deaths-in-10-years',
    evidence: 'Official parliamentary labour data on fatal and non-fatal factory injuries over 2015-2024.',
    precision: 'State',
  },
  {
    id: 'IND-GJ-013', state: 'Gujarat', district: 'Surat', locality: 'Nasirnagar',
    title: 'Demolition leaves over 100 families homeless; High Court scrutiny',
    category: 'Housing', description:
      'Over 100 families lost their homes after a demolition drive at Nasirnagar, and the municipal corporation shifted about 150 people to a community hall under court scrutiny.',
    severity: 'High', published: '2026-06-29', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/ahmedabad/gujarat-hardlook-a-surat-demolition-several-unanswered-questions-10762186',
    evidence: 'Documents the demolition, displacement, the corporation’s shifting account and court-ordered relief.',
    precision: 'Locality',
  },
  {
    id: 'IND-GJ-014', state: 'Gujarat', district: 'Ahmedabad, Mehsana',
    title: 'Major industries defy Gujarat’s local employment quota',
    category: 'Employment', description:
      'An RTI reply listed companies non-compliant with the local hiring policy, including 15 firms in Ahmedabad and seven in Mehsana.',
    severity: 'Medium', published: '2025-08-13', source: 'Frontline (The Hindu)',
    url: 'https://frontline.thehindu.com/news/gujarat-industries-flout-local-hiring-policy-rti-reveals/article69928155.ece',
    evidence: 'RTI-based list of non-compliant companies with district counts and named firms.',
    precision: 'State', confidence: 'Medium',
  },
  {
    id: 'IND-GJ-015', state: 'Gujarat', district: null,
    title: 'Over 6.41 lakh school dropouts identified across Gujarat',
    category: 'Education', description:
      'The education department identified more than 6.41 lakh dropouts across 44,000 schools and launched a re-enrolment campaign in 2026.',
    severity: 'High', published: '2026-08-09', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/ahmedabad/ahmedabad-records-86-success-in-bringing-back-dropouts-10824338',
    evidence: 'Statewide dropout count from the campaign and Ahmedabad’s 86% re-enrolment outcome.',
    precision: 'State',
  },
  {
    id: 'IND-GJ-016', state: 'Gujarat', district: 'Rajkot',
    title: 'Stray dog bite menace: 50 bites a day alleged in Rajkot',
    category: 'Public Safety', description:
      'Opposition allegations cite an average of 50 dog bites a day and 5,999 complaints in four months, while the municipal body reports a falling dog population.',
    severity: 'High', published: '2026-12-11', source: 'Dainik Bhaskar (English)',
    url: 'https://www.bhaskarenglish.in/local/gujarat/rajkot/news/rajkot-congress-questions-stray-dog-spending-cctv-footage-controversy-139953840.html',
    evidence: 'Presents RTI-based allegations on bite numbers and the municipal response on sterilisation spending.',
    precision: 'City', confidence: 'Medium',
  },

  // Maharashtra
  {
    id: 'IND-MH-001', state: 'Maharashtra', district: 'Mumbai Suburban', locality: 'Mithi River',
    title: 'Mithi river desilting halted on 8 of 10 stretches',
    category: 'Flooding', description:
      'Municipal data show no silt removed from eight of ten Mithi river stretches between August 2025 and January 2026, after a desilting scam probe.',
    severity: 'High', published: '2026-02-07', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/work-mithi-river-hit-no-desilting-8-stretches-6-months-10519804',
    evidence: 'Civic data show zero silt extraction on eight stretches and missed pre-monsoon targets.',
    precision: 'City', latitude: 19.065, longitude: 72.868,
  },
  {
    id: 'IND-MH-002', state: 'Maharashtra', district: 'Mumbai',
    title: 'Over 8,000 pothole complaints in two months despite road concretisation',
    category: 'Roads', description:
      'The municipal corporation received 8,032 pothole complaints between June 10 and August 20, 2026 across 26 wards and reported 7,829 resolved.',
    severity: 'High', published: '2026-08-22', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/road-makeover-complaints-crore-10844607',
    evidence: 'Civic complaints data by ward, with the eastern suburbs worst affected.',
    precision: 'City', latitude: 19.076, longitude: 72.8777,
  },
  {
    id: 'IND-MH-003', state: 'Maharashtra', district: 'Mumbai',
    title: 'Mithi river water quality far above permissible pollution limits',
    category: 'Water Supply', description:
      'An investigation found river water pollution far above permissible limits while flood-mitigation and pollution-abatement projects stalled.',
    severity: 'Critical', published: '2026-01-14', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/express-exclusive/bmc-polls-tomorrow-look-at-mithi-river-today-toxic-flow-projects-stalled-crores-unspent-10472115',
    evidence: 'Report documents exceedance of pollution limits and unspent project funds.',
    precision: 'City',
  },
  {
    id: 'IND-MH-004', state: 'Maharashtra', district: 'Mumbai', locality: 'Mankhurd',
    title: 'Storm water drains built for 55 mm/hour overwhelmed by extreme rain',
    category: 'Sanitation', description:
      'Drains carry 55 mm of rain per hour but increasingly frequent extreme events exceed that, creating new flooding spots each monsoon.',
    severity: 'High', published: '2026-01-06', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/waterlogging-mumbai-flooding-urgent-attention-10458225',
    evidence: 'Cites drain capacity against rainfall intensity and waterlogging at specific locations.',
    precision: 'City',
  },
  {
    id: 'IND-MH-005', state: 'Maharashtra', district: 'Mumbai',
    title: 'Mumbai spends clean-air grant but slips to 28th in national survey',
    category: 'Air Quality', description:
      'The city spent Rs 573.88 crore of a Rs 620.11 crore air-quality grant yet fell to 28th of 48 cities in the 2026 clean air survey.',
    severity: 'Medium', published: '2026-09-24', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/rs-493-crore-spent-e-buses-bmc-mumbai-clean-air-10891903',
    evidence: 'Spending figures, survey rankings and the shrinking bus fleet with pending e-bus deliveries.',
    precision: 'City',
  },
  {
    id: 'IND-MH-006', state: 'Maharashtra', district: 'Pune',
    title: 'Only 1 in 5 Pune residents has a bus every five minutes',
    category: 'Public Transport', description:
      'A transit access study found 94% of residents can reach public transport within a short walk, but only 21% have a bus every five minutes.',
    severity: 'Medium', published: '2026-08-28', event: '2026-08-24', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/pune/pune-pmpml-study-transit-deserts-bus-frequency-pnt-2026-10853695',
    evidence: 'Study findings on walking access and bus frequency, launched at a transport board meeting.',
    precision: 'City', latitude: 18.5204, longitude: 73.8567,
  },
  {
    id: 'IND-MH-007', state: 'Maharashtra', district: 'Pune', locality: 'Shivajinagar',
    title: 'Pune records no good-air days in four months of 2025',
    category: 'Air Quality', description:
      'A five-year analysis found only 48% of 1,660 monitored days had good or satisfactory air, and four months of 2025 had no good-air day.',
    severity: 'High', published: '2026-12-04', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/cities/pune/pune-air-quality-decline-shivajinagar-pollution-low-emission-zones-10991916',
    evidence: 'Analysis of 1,660 monitored days with station-level exceedances of the PM10 standard.',
    precision: 'City', latitude: 18.5308, longitude: 73.8478,
  },
  {
    id: 'IND-MH-008', state: 'Maharashtra', district: 'Pune', locality: 'Hinjewadi',
    title: 'Hinjewadi waste dump burns for 18 hours near schools',
    category: 'Waste Management', description:
      'Improperly disposed garbage on the Hinjewadi-Marunji link road burned for 18 hours, forcing residents and school students to breathe toxic smoke.',
    severity: 'High', published: '2026-12-09', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/cities/pune/hinjewadi-garbage-fire-toxic-smoke-waste-management-10998354',
    evidence: 'Documents the 18-hour fire, affected schools and recurring illegal dumping.',
    precision: 'Locality', latitude: 18.5913, longitude: 73.7389,
  },
  {
    id: 'IND-MH-009', state: 'Maharashtra', district: 'Pune',
    title: 'Pune generates about 2,400 tonnes of waste daily as plants underperform',
    category: 'Waste Management', description:
      'A municipal official said most processing plants underperform, after a legacy waste mound collapse at Moshi killed nine workers.',
    severity: 'High', published: '2026-07-18', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/pune/pune-civic-body-cleanliness-staff-pmc-official-manpower-gap-garbage-woes-10792072',
    evidence: 'Official statement on daily generation, processing shortfall and the Moshi collapse.',
    precision: 'City',
  },
  {
    id: 'IND-MH-010', state: 'Maharashtra', district: 'Pune', locality: 'Pimpri-Chinchwad',
    title: 'Weeks of power cuts after heavy rain trigger protests',
    category: 'Electricity', description:
      'Prolonged outages across Ravet, Wakad, Chinchwad and Bhosari MIDC led to protests, and a substation fire later cut power to about 3.1 lakh consumers.',
    severity: 'High', published: '2026-07-25', event: '2026-09-06', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/pune/pimpri-chinchwad-power-cuts-july-frequent-electricity-outages-10803590',
    evidence: 'Reports outages and demonstrations, plus a separate substation fire affecting metro services.',
    precision: 'City', latitude: 18.6298, longitude: 73.7997,
  },
  {
    id: 'IND-MH-011', state: 'Maharashtra', district: 'Palghar', locality: 'Jawhar',
    title: '811 health posts vacant; promised district hospital incomplete',
    category: 'Healthcare', description:
      'Official records showed 811 sanctioned posts vacant, including 50 medical officers, and the district hospital and trauma centre remain incomplete.',
    severity: 'High', published: '2026-02-10', event: '2026-02-10', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/811-posts-vacant-hospital-works-stalled-healthcare-workers-protest-palghar-10525296',
    evidence: 'Health department vacancy records and testimony from frontline workers at the protest.',
    precision: 'District', latitude: 19.6967, longitude: 72.7654,
  },
  {
    id: 'IND-MH-012', state: 'Maharashtra', district: null,
    title: 'Rs 1,800 crore health mission dues leave ASHA workers unpaid',
    category: 'Healthcare', description:
      'Over Rs 1,800 crore of National Health Mission funds remained pending across two financial years, affecting 45,000 frontline workers and ambulance payments.',
    severity: 'High', published: '2026-05-29', updated: '2026-11-04', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/unpaid-asha-workers-ambulances-stalled-is-maharashtras-public-health-system-running-on-credit-10713124',
    evidence: 'Pending dues across two years, the number of affected workers and follow-up on continued arrears.',
    precision: 'State',
  },
  {
    id: 'IND-MH-013', state: 'Maharashtra', district: 'Dharashiv',
    title: 'Drought declared in 265 talukas as farmers await relief',
    category: 'Agriculture', description:
      'The State declared drought in 265 of 358 talukas after an 18.8% monsoon deficit and later sanctioned Rs 7,500 crore for over 1.05 crore farmers.',
    severity: 'Critical', published: '2026-10-03', event: '2026-09-26', updated: '2026-12-09', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/long-reads/maharashtra-drought-women-farmers-water-debt-marathwada-10904702',
    evidence: 'Drought declaration, deficit figures and documented gaps in relief disbursal.',
    precision: 'State',
  },
  {
    id: 'IND-MH-014', state: 'Maharashtra', district: 'Mumbai', locality: 'Dharavi',
    title: 'Dharavi redevelopment evictions proceed without transit housing',
    category: 'Housing', description:
      'About 2,200 of 3,300 homes in Sector 6 were vacated, and residents were offered rent and brokerage instead of large-scale transit accommodation.',
    severity: 'High', published: '2026-08-06', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/cities/mumbai/dharavis-meghwadi-readies-for-demolition-2200-homes-in-sector-6-cleared-10820508',
    evidence: 'Records homes vacated, non-cooperation and the absence of transit housing.',
    precision: 'Locality', latitude: 19.043, longitude: 72.856,
  },

  // Madhya Pradesh
  {
    id: 'IND-MP-001', state: 'Madhya Pradesh', district: 'Indore', locality: 'Bhagirathpura',
    title: 'Contaminated municipal water killed dozens; commission finds decades of failure',
    category: 'Water Supply', description:
      'An outbreak from contaminated municipal water began around December 24, 2025 and was linked to at least 35 deaths; a judicial commission reported cumulative failures in September 2026.',
    severity: 'Critical', published: '2025-12-30', event: '2025-12-24', updated: '2026-09-30', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/madhya-pradesh/five-dead-over-1000-fall-ill-due-to-contaminated-water-from-municipal-pipeline-in-indore/article70453924.ece',
    evidence: 'Initial report of deaths and illness; the commission later recorded 35 deaths and systemic failures.',
    precision: 'Locality', latitude: 22.7196, longitude: 75.8577,
  },
  {
    id: 'IND-MP-002', state: 'Madhya Pradesh', district: 'Indore', locality: 'Bhagirathpura',
    title: 'Contaminated pipeline replaced; supply restored to 70% of area',
    category: 'Water Supply', description:
      'The municipal corporation told the High Court that the old pipeline is out of use and a new line covers 70% of Bhagirathpura, with tanker dependence continuing.',
    severity: 'High', published: '2026-03-05', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/indore-water-crisis-old-pipeline-no-longer-being-used-new-supply-line-now-covers-70-of-bhagirathpura-corporation-tells-court-10566852',
    evidence: 'Interim status report on pipeline replacement, restored coverage and acknowledged deaths.',
    precision: 'Locality', latitude: 22.7196, longitude: 75.8577,
  },
  {
    id: 'IND-MP-003', state: 'Madhya Pradesh', district: 'Bhopal', locality: 'New Market',
    title: 'Sanitation strike leaves over 2,500 tonnes of garbage uncollected',
    category: 'Waste Management', description:
      'An indefinite strike from November 4, 2026 left Bhopal with over 2,500 tonnes of uncollected garbage in three days and more than 400 vehicles idle.',
    severity: 'High', status: 'Resolved', published: '2026-11-06', event: '2026-11-04', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/madhya-pradesh/2026/Nov/06/bhopal-chokes-on-garbage-as-sanitation-workers-indefinite-strike-hits-mp-ahead-of-diwali',
    evidence: 'Strike dates, uncollected tonnage, idle vehicles and the subsequent call-off.',
    precision: 'City', latitude: 23.2599, longitude: 77.4126,
  },
  {
    id: 'IND-MP-004', state: 'Madhya Pradesh', district: 'Mauganj',
    title: 'Jal Jeevan probe finds Rs 3.85 crore paid for non-delivered supply',
    category: 'Water Supply', description:
      'The Economic Offences Wing found collapsed tanks, missing taps and incomplete pipework despite Rs 3.85 crore paid to a contractor.',
    severity: 'High', published: '2026-09-24', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/madhya-pradesh-jal-jeevan-mission-corruption-probe-10892910',
    evidence: 'Probe findings on payments, incomplete works and alleged collusion by officials.',
    precision: 'District',
  },
  {
    id: 'IND-MP-005', state: 'Madhya Pradesh', district: 'Bhopal',
    title: 'Urban bodies bought the same garbage truck at triple the price',
    category: 'Government Services', description:
      'A leaked review showed Rs 1,134 crore of purchases by 374 urban bodies with about Rs 250 crore in potential savings; action followed against 392 officials.',
    severity: 'High', published: '2026-10-22', updated: '2026-10-26', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/india/garbage-truck-triple-price-mp-bureaucrat-civic-bodies-inflated-purchases-10931944',
    evidence: 'Procurement totals, estimated savings foregone and the subsequent disciplinary action.',
    precision: 'State',
  },
  {
    id: 'IND-MP-006', state: 'Madhya Pradesh', district: 'Balaghat', locality: 'Bondari, Machhurda, Matla',
    title: '37 children died in Balaghat tribal villages in six months',
    category: 'Healthcare', description:
      'Health department data showed 30 of 37 child deaths occurred at home, with malaria in 10 cases, pneumonia in eight and measles in four.',
    severity: 'Critical', published: '2026-12-11', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/india/balaghat-children-deaths-hospital-outbreak-madhya-pradesh-11001295',
    evidence: 'Case-wise official data on where children died and the recorded causes.',
    precision: 'District', latitude: 21.8, longitude: 80.1833,
  },
  {
    id: 'IND-MP-007', state: 'Madhya Pradesh', district: 'Dhar, Barwani, Balaghat',
    title: '3.55 lakh malnourished children and 8,133 tribal-block child deaths',
    category: 'Healthcare', description:
      'Assembly replies disclosed 3,55,419 malnourished children, 67,349 severe cases and 8,133 child deaths in tribal blocks over nearly four years.',
    severity: 'Critical', published: '2026-12-09', source: 'The New Indian Express',
    url: 'https://www.newindianexpress.com/states/madhya-pradesh/2026/Dec/09/mp-records-8133-child-deaths-in-tribal-blocks-in-nearly-four-years-over-67000-severely-malnourished',
    evidence: 'Assembly reply figures with district breakdowns of malnourished caseloads.',
    precision: 'State',
  },
  {
    id: 'IND-MP-008', state: 'Madhya Pradesh', district: null,
    title: '68,197 teacher and principal posts vacant in government schools',
    category: 'Education', description:
      'The State told the Assembly that 63,224 teacher posts and 4,973 principal posts are vacant, and 2,553 schools lack girls’ toilets.',
    severity: 'High', published: '2026-12-09', updated: '2026-12-10', source: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/bhopal/madhya-pradesh-government-schools-face-68197-vacancies-as-70-principal-and-22-teacher-posts-remain-unfilled',
    evidence: 'Written Assembly reply on vacancies, recruitment and school facility gaps.',
    precision: 'State',
  },
  {
    id: 'IND-MP-009', state: 'Madhya Pradesh', district: null,
    title: 'About 7,000 government schools still function without electricity',
    category: 'Electricity', description:
      'The school education department says around 7,000 government schools have no power supply, limiting smart classrooms, computers and lighting.',
    severity: 'Medium', published: '2026-09-12', source: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/bhopal/teachers-light-the-lamp-of-knowledge-in-darkness-in-7000-schools-across-madhya-pradesh',
    evidence: 'Department data on schools without connections and the distribution companies’ pending work.',
    precision: 'State',
  },
  {
    id: 'IND-MP-010', state: 'Madhya Pradesh', district: 'Bhopal', locality: 'Berasia',
    title: 'Poor road design behind rural Bhopal crashes',
    category: 'Roads', description:
      'Rural police recorded 264 accidents and 75 deaths up to July 31, 2026 and identified eight or nine black spots; two-wheeler riders were about 75% of fatalities.',
    severity: 'High', published: '2026-09-22', updated: '2026-12-10', source: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/bhopal/rural-bhopal-records-75-road-deaths-in-seven-months-8-black-spots-identified',
    evidence: 'Police data on accidents, deaths and engineering causes at identified black spots.',
    precision: 'District', latitude: 23.2599, longitude: 77.4126,
  },
  {
    id: 'IND-MP-011', state: 'Madhya Pradesh', district: null,
    title: '63% of inspected government civil works fail quality audit',
    category: 'Roads', description:
      'An audit found more than 63% of civil works inspected over four months had deficiencies, explaining roads that fail soon after the monsoon.',
    severity: 'High', published: '2026-09-24', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/bhopal/built-to-crumble-63-mp-govt-works-fail-quality-test/articleshow/134468197.cms',
    evidence: 'Quality audit results across inspected works and their link to early pothole formation.',
    precision: 'State', confidence: 'Medium',
  },
  {
    id: 'IND-MP-012', state: 'Madhya Pradesh', district: 'Bhopal', locality: 'Old Union Carbide factory',
    title: 'Activists find faecal coliform in 68% of civic water samples',
    category: 'Water Supply', description:
      'Organisations representing gas tragedy survivors said 68% of municipal water samples in colonies around the abandoned factory tested positive for faecal coliform.',
    severity: 'High', published: '2026-07-31', event: '2026-07-31', source: 'The Hindu',
    url: 'https://www.thehindu.com/news/national/madhya-pradesh/sewage-contamination-detected-in-68-of-water-samples-near-bhopal-gas-tragedy-site-activists-claim/article71291044.ece',
    evidence: 'Activist and resident tests, not an official survey, are the basis of the claim.',
    precision: 'City', confidence: 'Medium', latitude: 23.2599, longitude: 77.4126,
  },
  {
    id: 'IND-MP-013', state: 'Madhya Pradesh', district: 'Jabalpur',
    title: 'NGT flags no sewers and untreated sewage in storm water drains',
    category: 'Sanitation', description:
      'The tribunal recorded the municipal corporation’s reply that drainage and sewer infrastructure is inadequate and untreated sewage enters storm water drains.',
    severity: 'High', published: '2025-09-25', event: '2025-09-22', source: 'National Green Tribunal',
    sourceType: 'Official',
    url: 'https://cmtb2b.s3.ap-south-1.amazonaws.com/dev/order_docs/ngt/070110201105-2024_25-09-2025-order-5.pdf',
    evidence: 'Tribunal order quoting the corporation’s reply on missing sewers and untreated discharge.',
    precision: 'City', latitude: 23.1815, longitude: 79.9864,
  },
  {
    id: 'IND-MP-014', state: 'Madhya Pradesh', district: 'Jhabua', locality: 'District hospital gate',
    title: 'Drain overflow outside Jhabua hospital unresolved for 15 days',
    category: 'Sanitation', description:
      'Dirty water overflowed onto the road outside the district hospital for about 15 days despite two cleaning attempts, amid a jurisdiction dispute.',
    severity: 'Medium', published: '2026-12-09', source: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/indore/drainage-overflow-outside-district-hospital-in-mps-jhabua-causes-inconvenience-to-patients-families-pedestrians',
    evidence: 'Report on the persistent overflow and unclear responsibility between hospital and municipality.',
    precision: 'Locality', confidence: 'Medium', latitude: 22.7677, longitude: 74.5906,
  },

  // Goa
  {
    id: 'IND-GA-001', state: 'Goa', district: 'North Goa',
    title: '46 localities face drinking water shortages for three years',
    category: 'Water Supply', description:
      'Government data show 46 localities across almost all constituencies dependent on tankers for three years, with augmentation works awaiting approval.',
    severity: 'High', published: '2026-09-19', source: 'The Navhind Times',
    url: 'https://navhindtimes.in/goanews/water-shortage-persists-across-46-localities-in-state',
    evidence: 'Report on 46 affected localities, tanker dependence and incomplete or unapproved works.',
    precision: 'State',
  },
  {
    id: 'IND-GA-002', state: 'Goa', district: 'South Goa', locality: 'Barcem-Kaddem',
    title: 'Villages beside Selaulim reservoir walk 4 km for drinking water',
    category: 'Water Supply', description:
      'The Human Rights Commission issued notices over the crisis in Barcem-Kaddem, where residents walk up to four kilometres despite a pipeline laid a decade ago.',
    severity: 'High', published: '2026-11-05', event: '2026-11-04', source: 'Herald Goa',
    url: 'https://www.heraldgoa.in/goa/goa-human-rights-commission-takes-suo-motu-cognisance-of-drinking-water-crisis-in-barcem-kaddem/494653',
    evidence: 'Commission order, notices to four authorities and accounts of corroded pipes and untreated supply.',
    precision: 'Locality',
  },
  {
    id: 'IND-GA-003', state: 'Goa', district: 'North Goa',
    title: 'Daily water demand of 695 MLD exceeds 677 MLD treatment capacity',
    category: 'Water Supply', description:
      'Treatment capacity is below demand, a gap reported alongside deficit rainfall and a construction boom, with hotels relying on private tankers.',
    severity: 'High', published: '2026-10-18', source: 'Herald Goa',
    url: 'https://www.heraldgoa.in/goa/deficit-rain-mega-housing-boom-threaten-goas-water-security/492321',
    evidence: 'Department figures on capacity and demand, hotel tanker use and a grievance hearing.',
    precision: 'State',
  },
  {
    id: 'IND-GA-004', state: 'Goa', district: 'North Goa', locality: 'Saligao',
    title: 'Waste plant shutdown leaves eight local bodies without wet waste disposal',
    category: 'Waste Management', description:
      'A 25-day maintenance shutdown at the Saligao facility stopped wet waste collection from six panchayats and two municipalities, and the second plant was at capacity.',
    severity: 'High', published: '2026-10-15', event: '2026-10-12', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/goa/wet-waste-piles-up-raises-stink-fear-after-collection-halted-for-8-local-bodies-at-saligao/articleshow/134975760.cms',
    evidence: 'Suspension of collection, piling waste and local bodies’ complaint of late notice.',
    precision: 'City', latitude: 15.5937, longitude: 73.8142,
  },
  {
    id: 'IND-GA-005', state: 'Goa', district: 'South Goa', locality: 'Margao',
    title: 'Margao has no functional waste plant and trucks waste 30 km',
    category: 'Waste Management', description:
      'Without a treatment plant at Sonsoddo, the council spends about Rs 44 lakh a month, including Rs 14 lakh to move wet waste 30 km.',
    severity: 'High', published: '2026-06-06', updated: '2026-10-15', source: 'The Navhind Times',
    url: 'https://navhindtimes.in/goanews/with-no-garbage-plant-margao-civic-body-shells-out-rs-44l-month-for-waste-disposal',
    evidence: 'Monthly spending, transported tonnage and the still-unbuilt bio-methanation plant.',
    precision: 'City', latitude: 15.2832, longitude: 73.9862,
  },
  {
    id: 'IND-GA-006', state: 'Goa', district: 'North Goa', locality: 'Porvorim',
    title: 'Two killed days after flyover opening; restrictions gridlock NH-66',
    category: 'Traffic', description:
      'Two people died on the new Porvorim elevated corridor, prompting two-wheeler restrictions that pushed congestion back onto NH-66.',
    severity: 'High', published: '2026-09-17', event: '2026-09-12', updated: '2026-10-03', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/porvorim-flyover-restrictions-atal-setu-exit-two-wheelers-10882622',
    evidence: 'Fatal crash, restrictions imposed and continued peak-hour congestion on the corridor.',
    precision: 'City', latitude: 15.537, longitude: 73.828,
  },
  {
    id: 'IND-GA-007', state: 'Goa', district: 'North Goa', locality: 'Panaji',
    title: 'Traffic police operate with 40% manpower shortfall',
    category: 'Traffic', description:
      'The traffic cell reported a 40% shortage of personnel relative to vehicle growth and called for multi-level parking and better parking management.',
    severity: 'Medium', published: '2026-07-25', source: 'The Times of India',
    url: 'https://timesofindia.indiatimes.com/city/goa/goa-traffic-police-face-40-manpower-shortfall-as-number-of-vehicles-zooms/articleshow/132633230.cms',
    evidence: 'Traffic cell statement on staffing and Panaji’s evening parking congestion.',
    precision: 'State',
  },
  {
    id: 'IND-GA-008', state: 'Goa', district: 'North Goa', locality: 'Mandovi river',
    title: 'Faecal coliform above limits at all 22 Mandovi sampling points',
    category: 'Pollution', description:
      'A pollution board report found 130 to 940 MPN/100 ml of faecal coliform, with all 22 sampling points exceeding the permissible limit during monsoon.',
    severity: 'High', published: '2026-10-21', source: 'The Indian Express',
    url: 'https://indianexpress.com/article/india/goa-mandovi-river-faecal-coliform-pollution-control-10929984/',
    evidence: 'Board interim report to the High Court with tide-wise coliform ranges.',
    precision: 'City', latitude: 15.4989, longitude: 73.8278,
  },
  {
    id: 'IND-GA-009', state: 'Goa', district: 'South Goa', locality: 'Mormugao port',
    title: 'NGT stays clearance for Mormugao channel deepening',
    category: 'Industry', description:
      'The tribunal stayed operationalisation of environmental and coastal clearances for deepening the approach channel for cape-size vessels.',
    severity: 'Medium', published: '2026-10-15', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/india/national-green-tribunal-mormugao-goa-port-project-10923697',
    evidence: 'Stay on the clearances dated July 21, 2025 and the local appeal behind it.',
    precision: 'City', latitude: 15.3981, longitude: 73.8113,
  },
  {
    id: 'IND-GA-010', state: 'Goa', district: 'South Goa', locality: 'Velsao',
    title: 'Railway double-tracking blocks access to Velsao homes',
    category: 'Rural Infrastructure', description:
      'Residents say railway double-tracking work has blocked access to their homes, and they also raise coal dust pollution and disputed railway land.',
    severity: 'Medium', published: '2026-10-24', source: 'The Indian Express',
    url: 'http://indianexpress.com/article/india/my-car-stands-like-a-prisoner-in-goa-village-a-railway-line-cuts-off-homes-10934465',
    evidence: 'Resident accounts of blocked access, coal dust and long-running land disputes.',
    precision: 'Locality', latitude: 15.3, longitude: 73.92,
  },
]
