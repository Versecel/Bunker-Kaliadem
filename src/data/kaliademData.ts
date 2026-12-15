export type AudioLanguage = 'en' | 'id' | 'jv' | 'ja' | 'nl';

export interface LanguageMeta {
  code: AudioLanguage;
  label: string;
  nativeLabel: string;
  speechLang: string;
}

export const AUDIO_LANGUAGES: LanguageMeta[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', speechLang: 'en-US' },
  { code: 'id', label: 'Indonesian', nativeLabel: 'Bahasa Indonesia', speechLang: 'id-ID' },
  { code: 'jv', label: 'Javanese', nativeLabel: 'Basa Jawa', speechLang: 'id-ID' },
  { code: 'ja', label: 'Japanese', nativeLabel: '日本語', speechLang: 'ja-JP' },
  { code: 'nl', label: 'Dutch', nativeLabel: 'Nederlands', speechLang: 'nl-NL' },
];

export interface HistoryChapter {
  id: string;
  numeral: string;
  eraLabel: string;
  years: string;
  title: string;
  subtitle: string;
  leadParagraph: string;
  paragraphs: string[];
  pullQuote: string;
  pullQuoteAttribution: string;
  marginNoteTitle: string;
  marginNoteBody: string;
  audioChapterId: string;
  tourEraId: 'present' | '2006' | '2010' | 'cutaway';
}

export const HISTORY_CHAPTERS: HistoryChapter[] = [
  {
    id: 'construction',
    numeral: 'I',
    eraLabel: 'Chapter One',
    years: '2001 – 2005',
    title: 'Construction & Inauguration',
    subtitle: 'Building a Concrete Sanctuary Four Kilometers from the Crater',
    leadParagraph:
      'In 2001, the Sleman Regency Government initiated the construction of Bunker Kaliadem in Kaliadem Hamlet, Kepuharjo Village, Cangkringan—positioned roughly 4 to 4.5 kilometers south-southeast of Mount Merapi’s active summit.',
    paragraphs: [
      'Conceived as a last-resort emergency refuge against lethal pyroclastic flows, the reinforced concrete structure was sunk directly into the slope facing the Kali Gendol drainage corridor. Engineers designed thick concrete retaining wing-walls and a subterranean chamber intended to deflect incandescent volcanic surges overhead.',
      'By 2003, physical construction was complete. The interior featured a double-layered heavy iron blast door system to seal out superheated ash, paired with an interior bathroom and brick water reservoir so sheltered villagers or volcanology observers could endure until an eruption subsided.',
      'In 2005, Bunker Kaliadem was officially inaugurated and placed into active service as both a civil emergency shelter for Kepuharjo residents and a forward observation post monitoring Mount Merapi’s southern flank.',
    ],
    pullQuote:
      'Built into the volcanic slope at 1,100 meters elevation, the bunker embodied the hope that reinforced concrete could outlast the fury of wedhus gembel.',
    pullQuoteAttribution: 'Sleman Civil Defense Archive, Plate I',
    marginNoteTitle: 'Site Specifications',
    marginNoteBody:
      'Distance to summit: 4.0–4.5 km. Access: Stepped concrete portal descending below grade. Safeguards: Dual steel blast doors and internal water reservoir (bak mandi).',
    audioChapterId: 'track-1',
    tourEraId: 'present',
  },
  {
    id: 'tragedy-2006',
    numeral: 'II',
    eraLabel: 'Chapter Two',
    years: 'June 13 – 16, 2006',
    title: 'The June 2006 Eruption Tragedy',
    subtitle: 'When Pyroclastic Clouds Overwhelmed the Shelter',
    leadParagraph:
      'On June 13, 2006, Mount Merapi’s seismic tremors and lava dome activity appeared to subside, prompting volcanological authorities to lower the alert status from Awas (Level IV / Watch) to Siaga (Level III / Standby).',
    paragraphs: [
      'That brief calm shattered the very next afternoon. At approximately 3:15 PM WIB on June 14, 2006, Mount Merapi erupted violently without warning. Its collapsing lava dome unleashed a massive pyroclastic density current—locally known as wedhus gembel—racing up to 7 kilometers down the Kali Gendol valley and across Kaliadem at speeds reaching 100 km/h and extreme temperatures between 600°C and 700°C.',
      'As residents fled downslope toward safer evacuation zones, two volunteers—Sarjono, a local resident of Kaliadem, and Sudarwanto, widely known as Kenteng, a volunteer from Artha Graha Peduli—ran inside Bunker Kaliadem for refuge. Within moments, scorching pyroclastic debris swept over and completely buried the bunker, sealing its exterior portal. Superheated gases and incandescent ash seeped through microscopic gaps in the iron doors, driving the interior temperature to fatal levels.',
      'On June 15, Search and Rescue (SAR) teams and fellow volunteers began excavating the buried portal, only to be forced back repeatedly: surface debris still burned at 300°C, melting rescuers’ rubber boots and igniting wooden shoring planks amid ongoing threats of secondary surges. After two days of digging and continuous water cooling, teams breached the second iron door on June 16, 2006—recovering Sarjono near the entrance at 7:15 AM WIB and Sudarwanto (Kenteng) inside the bathroom water tank at 7:50 AM WIB.',
    ],
    pullQuote:
      'Even twenty-four hours after the surge, the volcanic sand burying the concrete portal radiated 300°C—hot enough to melt rescue boots and char timber.',
    pullQuoteAttribution: 'SAR Excavation Field Log, June 15, 2006',
    marginNoteTitle: 'Forensic Lesson',
    marginNoteBody:
      'Although the concrete shell survived structurally, thermal conduction and superheated gas infiltration proved that subterranean bunkers in direct flow paths become fatal ovens when buried.',
    audioChapterId: 'track-2',
    tourEraId: '2006',
  },
  {
    id: 'eruption-2010',
    numeral: 'III',
    eraLabel: 'Chapter Three',
    years: '2006 – Present',
    title: 'The 2010 Catastrophe & Living Memorial',
    subtitle: 'Four Meters Under Volcanic Rock, Then Reborn as Monument',
    leadParagraph:
      'Following the June 2006 tragedy, authorities excavated the volcanic sand and fundamentally re-evaluated every emergency shelter across Mount Merapi’s flanks, concluding that no bunker could safely withstand direct pyroclastic burial.',
    paragraphs: [
      'Four years later, between October 26 and November 2010, Mount Merapi unleashed its largest eruption in over a century. Towering eruption columns and relentless pyroclastic flows devastated Cangkringan, sweeping directly over Kaliadem and burying the entire bunker complex beneath roughly 4 meters of volcanic sand, boulders, and ash—erasing it completely from the landscape.',
      'Once volcanic activity subsided and thick deposits were gradually excavated, the Sleman administration permanently decommissioned Bunker Kaliadem as a civil shelter. Today, framed by brick memorial pillars and its signature hillside sign beneath the steaming cone of Merapi, the site stands as a solemn historical monument and a central destination on the Merapi Jeep Lava Tour.',
    ],
    pullQuote:
      'Decommissioned as a shelter, preserved as testimony: Bunker Kaliadem now teaches generations how to read the mountain with humility.',
    pullQuoteAttribution: 'Kepuharjo Memorial Plaque',
    marginNoteTitle: 'Visiting Today',
    marginNoteBody:
      'Visitors can walk down the excavated concrete steps, inspect the heavy steel blast doors, and step inside the preserved tiled chamber and water tank.',
    audioChapterId: 'track-4',
    tourEraId: '2010',
  },
];

export interface TimelineEvent {
  id: string;
  date: string;
  year: number;
  category: 'construction' | '2006' | '2010' | 'merapi-context';
  title: string;
  alertLevel?: string;
  metrics?: { label: string; value: string }[];
  summary: string;
  detail: string;
  tourEraId: 'present' | '2006' | '2010' | 'cutaway';
}

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'ev-1930',
    date: 'Nov – Dec 1930',
    year: 1930,
    category: 'merapi-context',
    title: 'Historic 1930 Merapi Eruption',
    alertLevel: 'Historical Baseline',
    metrics: [
      { label: 'Pyroclastic Reach', value: '12 km' },
      { label: 'Villages Affected', value: '13 settlements' },
    ],
    summary: 'One of the deadliest 20th-century eruptions, carving deep southern pyroclastic channels.',
    detail:
      'Established modern volcanological monitoring around Mount Merapi, prompting decades of observation posts along the southern and western slopes.',
    tourEraId: 'present',
  },
  {
    id: 'ev-2001',
    date: '2001',
    year: 2001,
    category: 'construction',
    title: 'Groundbreaking of Bunker Kaliadem',
    alertLevel: 'Planning & Civil Works',
    metrics: [
      { label: 'Distance to Summit', value: '4.0–4.5 km' },
      { label: 'Jurisdiction', value: 'Sleman Regency' },
    ],
    summary: 'Construction begins in Kaliadem Hamlet, Kepuharjo Village, Cangkringan.',
    detail:
      'Designed as an emergency refuge for residents and observers caught near Kaliadem when pyroclastic surges descended the southern slope.',
    tourEraId: 'present',
  },
  {
    id: 'ev-2003',
    date: '2003',
    year: 2003,
    category: 'construction',
    title: 'Physical Structure & Blast Doors Completed',
    alertLevel: 'Completed Build',
    metrics: [
      { label: 'Door System', value: '2 Iron Doors' },
      { label: 'Interior', value: 'Bathroom & Tank' },
    ],
    summary: 'Thick reinforced concrete vault finished with double-layered iron doors and interior water tank.',
    detail:
      'Equipped with a vestibule, heavy dual steel blast doors, and a tiled interior bathroom featuring a brick water reservoir (bak mandi).',
    tourEraId: 'cutaway',
  },
  {
    id: 'ev-2005',
    date: '2005',
    year: 2005,
    category: 'construction',
    title: 'Official Inauguration & Active Service',
    alertLevel: 'Operational',
    metrics: [
      { label: 'Role', value: 'Shelter & Post' },
      { label: 'Elevation', value: '~1,100 m ASL' },
    ],
    summary: 'Officially inaugurated as an emergency shelter and volcanic observation post.',
    detail:
      'Served local villagers harvesting grass, sand miners, and forward volcanology monitors working near Kali Gendol.',
    tourEraId: 'present',
  },
  {
    id: 'ev-2006-06-13',
    date: 'June 13, 2006',
    year: 2006,
    category: '2006',
    title: 'Alert Lowered from Awas to Siaga',
    alertLevel: 'Siaga (Level III)',
    metrics: [
      { label: 'Previous Status', value: 'Awas (Level IV)' },
      { label: 'New Status', value: 'Siaga (Level III)' },
    ],
    summary: 'Apparent calming of volcanic activity prompts authorities to downgrade the alert status.',
    detail:
      'Residents and relief volunteers returned closer to Kaliadem to check livestock, homes, and logistics following weeks of heightened tension.',
    tourEraId: 'present',
  },
  {
    id: 'ev-2006-06-14-surge',
    date: 'June 14, 2006 · 3:15 PM WIB',
    year: 2006,
    category: '2006',
    title: 'Catastrophic Wedhus Gembel Pyroclastic Surge',
    alertLevel: 'Awas (Critical Surge)',
    metrics: [
      { label: 'Surge Speed', value: '100 km/h' },
      { label: 'Temperature', value: '600–700 °C' },
      { label: 'Runout Distance', value: '7.0 km' },
    ],
    summary: 'Mount Merapi erupts violently, sending a searing pyroclastic flow down Kali Gendol into Kaliadem.',
    detail:
      'Moving up to 100 km/h at 600–700°C, the glowing cloud swept 7 km along Kali Gendol, engulfing Kaliadem Hamlet in seconds.',
    tourEraId: '2006',
  },
  {
    id: 'ev-2006-06-14-shelter',
    date: 'June 14, 2006 · Late Afternoon',
    year: 2006,
    category: '2006',
    title: 'Two Volunteers Seek Shelter Inside Bunker',
    alertLevel: 'Entombment',
    metrics: [
      { label: 'Volunteers', value: 'Sarjono & Sudarwanto' },
      { label: 'Condition', value: 'Portal Buried' },
    ],
    summary: 'While villagers evacuate downslope, Sarjono and Sudarwanto (Kenteng) enter the bunker.',
    detail:
      'Volcanic debris completely buried the entrance. Superheated gas and ash infiltrated gaps in the steel doors, causing interior temperatures to soar.',
    tourEraId: '2006',
  },
  {
    id: 'ev-2006-06-15',
    date: 'June 15, 2006',
    year: 2006,
    category: '2006',
    title: 'SAR Excavation Halted by 300°C Debris',
    alertLevel: 'Rescue Operations',
    metrics: [
      { label: 'Debris Temp', value: '300 °C' },
      { label: 'Hazard', value: 'Secondary Surges' },
    ],
    summary: 'Rescue teams dig through incandescent sand that melts boots and burns wooden planks.',
    detail:
      'SAR personnel and volunteers sprayed water continuously to cool the volcanic overburden while bracing against fresh eruption threats.',
    tourEraId: '2006',
  },
  {
    id: 'ev-2006-06-16',
    date: 'June 16, 2006 · 7:15 & 7:50 AM WIB',
    year: 2006,
    category: '2006',
    title: 'Second Iron Door Breached & Victims Recovered',
    alertLevel: 'Recovery Completed',
    metrics: [
      { label: 'Sarjono Found', value: '07:15 WIB' },
      { label: 'Sudarwanto Found', value: '07:50 WIB' },
    ],
    summary: 'After two days of cooling and digging, rescuers force open the inner steel door.',
    detail:
      'Sarjono was found near the entrance at 7:15 AM WIB; Sudarwanto (Kenteng) was recovered inside the bathroom water tank at 7:50 AM WIB.',
    tourEraId: 'cutaway',
  },
  {
    id: 'ev-2010',
    date: 'Oct 26 – Nov 2010',
    year: 2010,
    category: '2010',
    title: 'Centennial Eruption Buries Bunker Under 4 Meters',
    alertLevel: 'Awas (Level IV)',
    metrics: [
      { label: 'Burial Depth', value: '4.0 meters' },
      { label: 'Plume Column', value: '18 km' },
    ],
    summary: 'Massive pyroclastic flows sweep Cangkringan and completely hide Bunker Kaliadem from view.',
    detail:
      'Over 350,000 residents were evacuated across Sleman and surrounding regencies as Merapi reshaped Kali Gendol and buried the bunker beneath 4 meters of rock and ash.',
    tourEraId: '2010',
  },
  {
    id: 'ev-present',
    date: 'Post-2010 – Present',
    year: 2024,
    category: '2010',
    title: 'Decommissioned & Opened as Memorial Monument',
    alertLevel: 'Historical Site',
    metrics: [
      { label: 'Status', value: 'Decommissioned' },
      { label: 'Tourism Role', value: 'Jeep Lava Tour Stop' },
    ],
    summary: 'Excavated from the 2010 ash and preserved as a permanent memorial and educational landmark.',
    detail:
      'Today Bunker Kaliadem stands open to visitors, students, and Merapi Jeep Lava Tours as a solemn monument to volcanic resilience and tragedy.',
    tourEraId: 'present',
  },
];

export interface PhotoHotspot {
  id: string;
  number: string;
  xPercent: number;
  yPercent: number;
  title: string;
  eraTag: string;
  description: string;
  forensicFact: string;
}

export interface ArchivalPhotoItem {
  id: string;
  accessionCode: string;
  plateLabel: string;
  title: string;
  location: string;
  imageSrc: string;
  alt: string;
  caption: string;
  supportsBurialOverlay?: boolean;
  hotspots: PhotoHotspot[];
}

export const ARCHIVAL_PHOTOS: ArchivalPhotoItem[] = [
  {
    id: 'exterior-monument',
    accessionCode: 'BK-ARC-1096',
    plateLabel: 'Plate I · Exterior Portal & Summit Sightline',
    title: 'Bunker Kaliadem Beneath Mount Merapi',
    location: 'Kaliadem Hamlet, Kepuharjo, Cangkringan · 4.5 km from Summit',
    imageSrc: '/assets/aistudio/IMG_1096_18655ce1.jpeg',
    alt: 'Exterior view of Bunker Kaliadem concrete stairs, arched entrance, brick pillars, and Mount Merapi rising directly behind under a blue sky.',
    caption:
      'Excavated concrete steps and reinforced wing-walls leading down to the arched entrance portal, framed by memorial brick pillars with Mount Merapi steaming 4.5 km behind.',
    supportsBurialOverlay: true,
    hotspots: [
      {
        id: 'hs-summit',
        number: '01',
        xPercent: 49,
        yPercent: 18,
        title: 'Mount Merapi Active Crater Rim',
        eraTag: '4.0–4.5 km North-Northwest',
        description:
          'From this angle, visitors look straight up the southern flank where the 2006 dome collapse and 2010 explosive column sent pyroclastic flows down toward Kali Gendol.',
        forensicFact: '2006 wedhus gembel surge traveled up to 7 km at 100 km/h and 600–700°C.',
      },
      {
        id: 'hs-signage',
        number: '02',
        xPercent: 52,
        yPercent: 48,
        title: 'Upper Observation Terrace & Monument Sign',
        eraTag: 'Post-2010 Memorial Restoration',
        description:
          'Installed atop the masonry retaining wall after the 2010 excavation. During the November 2010 eruption, volcanic sand reached nearly up to this upper terrace.',
        forensicFact: 'Roughly 4 meters of tephra and boulders completely covered the lower portal in 2010.',
      },
      {
        id: 'hs-pillars',
        number: '03',
        xPercent: 7,
        yPercent: 48,
        title: 'Javanese Brick Memorial Pillars',
        eraTag: 'Memorial Precinct',
        description:
          'Flanking brick columns with traditional Javanese roof finials mark the transition from active evacuation zone to solemn commemorative site.',
        forensicFact: 'Decommissioned permanently as a civil shelter after post-2006 safety reviews.',
      },
      {
        id: 'hs-wingwall',
        number: '04',
        xPercent: 25,
        yPercent: 80,
        title: 'Reinforced Concrete Wing-Walls & Steps',
        eraTag: '2001–2003 Engineering',
        description:
          'Sloped concrete buttresses and descending steps were engineered to guide villagers below ground level, away from lateral blast pressure.',
        forensicFact: 'On June 15, 2006, SAR teams dug through 300°C volcanic sand piled flush over these steps.',
      },
      {
        id: 'hs-arch',
        number: '05',
        xPercent: 49,
        yPercent: 84,
        title: 'Submerged Entrance Archway Threshold',
        eraTag: 'June 14–16, 2006 Focal Point',
        description:
          'Beyond this concrete arch sat the first and second heavy iron blast doors. Scorching ash forced through door tolerances during burial, trapping the two volunteers inside.',
        forensicFact: 'Sarjono was discovered near this inner entrance threshold at 7:15 AM WIB on June 16, 2006.',
      },
    ],
  },
  {
    id: 'interior-bathroom',
    accessionCode: 'BK-ARC-1098',
    plateLabel: 'Plate II · Interior Chamber & Water Reservoir',
    title: 'Inside the Preserved Bunker Bathroom',
    location: 'Subterranean Interior Chamber, Bunker Kaliadem',
    imageSrc: '/assets/aistudio/IMG_1098_8bf5daee.jpeg',
    alt: 'Interior of Bunker Kaliadem showing white ceramic wall tiles with thermal damage, dark soot staining, and the brick water tank (bak mandi) in the corner.',
    caption:
      'The inner bathroom chamber as preserved today—showing soot-darkened mortar, cracked white wall tiles, and the corner brick water tank (bak mandi) where Sudarwanto sought final relief from the heat.',
    supportsBurialOverlay: false,
    hotspots: [
      {
        id: 'hs-tank',
        number: '01',
        xPercent: 36,
        yPercent: 68,
        title: 'Brick Water Reservoir (Bak Mandi)',
        eraTag: 'June 16, 2006 · 7:50 AM WIB',
        description:
          'Built in 2003 to supply emergency water inside the sealed shelter. As interior temperatures rose uncontrollably during the 2006 burial, volunteer Sudarwanto (Kenteng) climbed into this tank to cool himself.',
        forensicFact: 'SAR rescuers recovered Sudarwanto inside this water tank at 7:50 AM WIB, June 16, 2006.',
      },
      {
        id: 'hs-tiles',
        number: '02',
        xPercent: 56,
        yPercent: 34,
        title: 'Heat-Fractured Ceramic Wall Tiles',
        eraTag: 'Thermal Stress Evidence',
        description:
          'Sections of glazed white tile cracked, spalled, and detached from the concrete substrate due to extreme thermal conduction and steam expansion inside the sealed vault.',
        forensicFact: 'Exterior pyroclastic flows reached 600–700°C; buried ash held 300°C heat for days.',
      },
      {
        id: 'hs-soot',
        number: '03',
        xPercent: 22,
        yPercent: 25,
        title: 'Volcanic Ash & Soot Infiltration',
        eraTag: 'Fine Particulate Trace',
        description:
          'Dark mineral staining across the upper concrete ceiling and mortar joints records where fine superheated volcanic dust penetrated the vault despite closed steel doors.',
        forensicFact: 'Proved that airtight seals must be paired with active thermal insulation and escape routes.',
      },
    ],
  },
  {
    id: 'interior-tunnel-hall',
    accessionCode: 'BK-ARC-1104',
    plateLabel: 'Plate III · Corrugated Tunnel & Rock Mound',
    title: 'Main Subterranean Chamber & Volcanic Boulder',
    location: 'Inside Bunker Kaliadem · Looking Toward Exit Stairs',
    imageSrc: '/assets/aistudio/IMG_1104_ed76403d.jpeg',
    alt: 'Interior of Bunker Kaliadem showing curved corrugated steel ceiling, bulkhead lamps, white tiled floor, central volcanic ash and boulder mound with flower offerings, and three doorways at the end wall.',
    caption:
      'Inside the corrugated steel barrel-vault chamber looking toward the three-doorway exit wall: the bathroom on the left, open double iron doors leading up the concrete stairs in the center, and the central solidified volcanic block.',
    supportsBurialOverlay: false,
    hotspots: [
      {
        id: 'hs-mound',
        number: '01',
        xPercent: 51,
        yPercent: 64,
        title: 'Solidified Volcanic Mound & Offerings',
        eraTag: '2010 Eruption Remnant',
        description:
          'Resting on the tiled floor in the center of the hall is a massive solidified block of volcanic mud and rock surrounded by basalt boulders, bearing traditional Javanese flower offerings.',
        forensicFact: 'Preserved in situ as a tangible reminder of the pyroclastic forces that overwhelmed the vault.',
      },
      {
        id: 'hs-arch-vault',
        number: '02',
        xPercent: 52,
        yPercent: 18,
        title: 'Corrugated Steel Arch Ceiling & Lamps',
        eraTag: 'Structural Vaulting',
        description:
          'Ribbed galvanized steel arches spring from weathered concrete dado walls, fitted with caged industrial bulkhead lamps and an overhead central pendant.',
        forensicFact: 'Designed to distribute extreme overburden loads from volcanic tephra above.',
      },
      {
        id: 'hs-three-doors',
        number: '03',
        xPercent: 40,
        yPercent: 44,
        title: 'Exit Stairs, Double Doors & Left Bathroom',
        eraTag: 'Portal & Bathroom Axis',
        description:
          'From left to right along the end wall sit the tiled bathroom (with its dark water tank visible), the main double iron doors opening onto steep concrete exit stairs, and the right utility alcove.',
        forensicFact: 'Sarjono was found near this central doorway at 7:15 AM WIB; Sudarwanto inside the left bathroom at 7:50 AM WIB.',
      },
    ],
  },
  {
    id: 'aerial-memorial-grounds',
    accessionCode: 'BK-ARC-5145',
    plateLabel: 'Plate IV · Aerial Grounds & Tower',
    title: 'Memorial Grounds, Tower & Merapi Slope',
    location: 'Kaliadem Memorial Precinct · Cangkringan',
    imageSrc: '/assets/aistudio/image_514566a6.jpeg',
    alt: 'Wide elevated view of Bunker Kaliadem showing the stepped stone-cobble terrace, Bunker Kaliadem sign, 3-story brick-and-blue observation tower on the right, volcanic trail, and Mount Merapi behind.',
    caption:
      'Elevated view across the excavated memorial plaza showing the Bunker Kaliadem stepped masonry terrace, the three-story observation tower on the east flank, and the volcanic debris corridor leading up toward Mount Merapi.',
    supportsBurialOverlay: true,
    hotspots: [
      {
        id: 'hs-tower',
        number: '01',
        xPercent: 82,
        yPercent: 72,
        title: 'Three-Story Observation Tower (Gardu Pandang)',
        eraTag: 'Memorial Precinct Landmark',
        description:
          'Standing beside the bunker plaza, this three-tier brick-and-blue viewing tower allows visitors and monitors to survey Kali Gendol and the southern crater rim.',
        forensicFact: 'Offers a clear panoramic vantage point over the 2006 and 2010 pyroclastic paths.',
      },
      {
        id: 'hs-terrace-steps',
        number: '02',
        xPercent: 49,
        yPercent: 68,
        title: 'Tiered Stone-Cobble Retaining Terrace',
        eraTag: 'Post-2010 Reconstruction',
        description:
          'Four semicircular stone-and-mortar terraces rise directly above the submerged concrete portal, crowned by the orange Bunker Kaliadem letters.',
        forensicFact: 'In November 2010, volcanic sand completely buried the portal below these terraces.',
      },
      {
        id: 'hs-trail',
        number: '03',
        xPercent: 50,
        yPercent: 44,
        title: 'Southern Pyroclastic Debris Corridor',
        eraTag: '4.5 km to Crater Rim',
        description:
          'A pale grey trail of volcanic sand and scrub winds straight up toward Mount Merapi’s forested foothills and active smoking summit.',
        forensicFact: 'Pyroclastic density currents crossed this slope at up to 100 km/h in June 2006.',
      },
    ],
  },
];

export interface AudioChapter {
  id: string;
  number: string;
  title: string;
  durationLabel: string;
  scripts: Record<AudioLanguage, string>;
}

export const AUDIO_CHAPTERS: AudioChapter[] = [
  {
    id: 'track-1',
    number: '01',
    title: 'Origins in Cangkringan (2001–2005)',
    durationLabel: '01:15',
    scripts: {
      en: 'Welcome to Bunker Kaliadem. Standing four point five kilometers from Mount Merapi’s summit, this reinforced concrete shelter was begun in 2001 by the Sleman Regency Government. Completed in 2003 with double-layered iron doors and an interior bathroom, it was inaugurated in 2005 to shield local residents and observers from volcanic surges.',
      id: 'Selamat datang di Bunker Kaliadem. Berdiri sekitar empat setengah kilometer dari puncak Gunung Merapi, bungker beton bertulang ini mulai dibangun pada tahun 2001 oleh Pemerintah Kabupaten Sleman. Rampung pada 2003 dengan pintu besi berlapis ganda serta kamar mandi di dalamnya, bungker ini diresmikan pada 2005 sebagai tempat berlindung darurat dan pos pengamatan.',
      jv: 'Sugeng rawuh wonten ing Bunker Kaliadem. Dumunung udakara sekawan setengah kilometer saking puncak Gunung Merapi, bungker beton punika dipunbangun wiwit taun 2001 dening Pemerintah Kabupaten Sleman. Rampung ing taun 2003 kanthi lawang wesi rangkep kalih lan jedhing wonten lebetipun, lajeng dipunresmekaken taun 2005 minangka papan pangungsen darurat.',
      ja: 'ブンケル・カリアデムへようこそ。ムラピ山の山頂から約4.5キロメートルに位置するこの鉄筋コンクリート製シェルターは、2001年にスレマン県政府によって着工されました。二重の鉄扉と内部の浴室を備えて2003年に完成し、2005年に緊急避難所および観測拠点として正式に開設されました。',
      nl: 'Welkom bij Bunker Kaliadem. Gelegen op viereneenhalve kilometer van de top van de Merapi, werd deze betonnen schuilkelder in 2001 gebouwd door het bestuur van Sleman. Voltooid in 2003 met dubbele ijzeren deuren en een interne badkamer, werd de bunker in 2005 geopend als noodonderkomen en observatiepost.',
    },
  },
  {
    id: 'track-2',
    number: '02',
    title: 'The Wedhus Gembel Surge (June 14, 2006)',
    durationLabel: '01:30',
    scripts: {
      en: 'On June 13, 2006, Merapi appeared to calm, and authorities lowered its alert from Awas to Siaga. Yet at three fifteen PM on June 14, a violent eruption sent a pyroclastic surge racing seven kilometers toward Kali Gendol at one hundred kilometers per hour and six hundred to seven hundred degrees Celsius. Two volunteers, Sarjono and Sudarwanto, sought shelter inside as incandescent debris buried the bunker.',
      id: 'Pada 13 Juni 2006, aktivitas Merapi tampak mereda sehingga status diturunkan dari Awas menjadi Siaga. Namun pada 14 Juni pukul 15.15 WIB, letusan dahsyat memicu awan panas wedhus gembel sejauh tujuh kilometer ke arah Kali Gendol dengan kecepatan seratus kilometer per jam dan suhu enam ratus hingga tujuh ratus derajat Celsius. Dua relawan, Sarjono dan Sudarwanto, berlindung di dalam bungker saat material vulkanik menimbun seluruh bangunan.',
      jv: 'Ing tanggal 13 Juni 2006, Gunung Merapi ketingal sareh ngantos statusipun dipunandhapaken saking Awas dados Siaga. Nanging tanggal 14 Juni tabuh telu langkung gangsal welas sonten, wedhus gembel nerjang pitung kilometer tumuju Kali Gendol kanthi kecepatan satus kilometer saben jam lan panas nem atus ngantos pitung atus derajat Celsius. Relawan kalih, Sarjono lan Sudarwanto, mlebet bungker nalika pasir panas ngurug lawangipun.',
      ja: '2006年6月13日、ムラピ山の活動が落ち着いたかに見え、警戒レベルはアワスからシアガへ引き下げられました。しかし翌6月14日午後3時15分、激しい噴火が発生し、時速100キロメートル、摂氏600から700度の火砕流がカリ・ゲンドル方面へ7キロメートルにわたって押し寄せました。2人のボランティア、サルジョノ氏とスダルワント氏がシェルター内に避難した直後、高熱の噴出物がバンカーを完全に埋め尽くしました。',
      nl: 'Op 13 juni 2006 leek de Merapi te kalmeren en werd de waarschuwingsstatus verlaagd van Awas naar Siaga. Maar op 14 juni om kwart over drie in de middag volgde een plotselinge uitbarsting. Een pyroclastische wolk raasde zeven kilometer richting Kali Gendol met honderd kilometer per uur en temperaturen tot zevenhonderd graden Celsius. Vrijwilligers Sarjono en Sudarwanto vluchtten de bunker in terwijl gloeiend puin de ingang begroef.',
    },
  },
  {
    id: 'track-3',
    number: '03',
    title: 'Excavation & Sacrifice (June 15–16, 2006)',
    durationLabel: '01:25',
    scripts: {
      en: 'On June 15, Search and Rescue teams fought three-hundred-degree surface debris that melted boots and charred wooden planks. After two days of digging and spraying water, rescuers forced open the second iron door on June 16. They found Sarjono near the entrance at seven fifteen AM, and Sudarwanto, known as Kenteng, inside the bathroom water tank at seven fifty AM.',
      id: 'Pada 15 Juni, tim SAR berusaha menggali timbunan, namun berkali-kali terhenti karena suhu permukaan masih mencapai tiga ratus derajat Celsius yang melelehkan sepatu bot dan membakar papan kayu. Setelah dua hari penggalian dan penyiraman air, pada 16 Juni pagi pintu besi kedua berhasil didobrak. Jenazah Sarjono ditemukan di dekat pintu masuk pukul 07.15 WIB, dan Sudarwanto atau Kenteng di dalam bak air kamar mandi pukul 07.50 WIB.',
      jv: 'Tanggal 15 Juni, tim SAR nyobi ngedhuk urugan pasir, nanging kaping pinten-pinten kendel amargi panasipun taksih tigang atus derajat Celsius ngantos ngelelehaken sepatu lan ngobong blabag kayu. Sasampunipun kalih dinten dipunsiram toya lan dipunkedhuk, tanggal 16 Juni enjing lawang wesi kaping kalih saget dipunbikak. Sarjono pinanggih celak lawang tabuh 07.15 WIB, lan Sudarwanto utawi Kenteng wonten salebetipun bak toya jedhing tabuh 07.50 WIB.',
      ja: '6月15日、救助隊は掘削を開始しましたが、地表温度がなお摂氏300度に達し、長靴が溶け木材が燃える過酷な状況で作業は幾度も中断されました。2日間の放水と掘削の末、6月16日朝、二重目の鉄扉がこじ開けられました。午前7時15分に入口付近でサルジョノ氏が、午前7時50分に浴室の水槽内でケンテンの名で知られるスダルワント氏が発見されました。',
      nl: 'Op 15 juni begonnen reddingsteams met graven, maar moesten herhaaldelijk stoppen omdat het puin nog driehonderd graden Celsius heet was en laarzen deed smelten. Na twee dagen koelen met water forceerden zij op 16 juni de tweede ijzeren deur. Sarjono werd om kwart over zeven bij de ingang gevonden, en Sudarwanto om tien voor acht in het waterreservoir van de badkamer.',
    },
  },
  {
    id: 'track-4',
    number: '04',
    title: 'Buried Under Four Meters (2010–Present)',
    durationLabel: '01:15',
    scripts: {
      en: 'After 2006 proved shelters could not survive direct burial, authorities re-evaluated all bunkers around Merapi. Then, between October 26 and November 2010, a catastrophic eruption buried Bunker Kaliadem beneath roughly four meters of volcanic sand and rock, hiding it from view. Excavated once more, it now stands permanently decommissioned as a memorial and major stop on the Merapi Jeep Lava Tour.',
      id: 'Tragedi 2006 membuktikan bungker tidak aman jika tertimbun langsung awan panas. Lalu pada letusan dahsyat 26 Oktober hingga November 2010, material vulkanik kembali mengubur Bunker Kaliadem sedalam sekitar empat meter hingga tak terlihat sama sekali. Setelah digali kembali, situs ini dinonaktifkan sebagai tempat berlindung dan kini menjadi monumen bersejarah serta destinasi utama Merapi Jeep Lava Tour.',
      jv: 'Sasampunipun tragedi 2006 mbuktekaken bungker boten aman menawi kaurug lahar panas, sedaya bungker ing Merapi dipunevaluasi. Lajeng ing letusan ageng Oktober dumugi November 2010, Bunker Kaliadem kaurug malih ngantos kandelipun sekawan meter. Sasampunipun dipunkedhuk malih, papan punika dados monumen sejarah lan tujuan utama Merapi Jeep Lava Tour.',
      ja: '2006年の悲劇を受け、火砕流の直撃に耐えられるシェルターはないことが判明し、ムラピ周辺の避難施設は見直されました。そして2010年10月26日から11月にかけての大噴火で、バンカーは約4メートルの火山砂と岩石の下に再び完全に埋没しました。掘り起こされた現在、シェルターとしての役目を終え、歴史記念碑およびジープ・ラバ・ツアーの主要地点として保存されています。',
      nl: 'Na 2006 werden alle schuilkelders rond de Merapi herbeoordeeld. Tijdens de verwoestende uitbarsting van oktober en november 2010 werd Bunker Kaliadem opnieuw begraven onder vier meter vulkanisch zand en rotsen. Na heropgraving is de bunker definitief buiten gebruik gesteld als schuilplaats en opengesteld als historisch monument en hoogtepunt van de Merapi Jeep Lava Tour.',
    },
  },
];

export interface VisitorReview {
  id: string;
  author: string;
  origin: string;
  visitType: 'Jeep Lava Tour' | 'Historical Research' | 'Sunrise Visit';
  rating: number;
  date: string;
  comment: string;
}

export const INITIAL_REVIEWS: VisitorReview[] = [
  {
    id: 'rev-1',
    author: 'Raden Hendra Kusuma',
    origin: 'Yogyakarta, Indonesia',
    visitType: 'Historical Research',
    rating: 5,
    date: 'Nov 2026',
    comment:
      'Standing at the top of the concrete wing-walls and seeing Mount Merapi towering directly behind the bunker sign is deeply humbling. Walking inside to see the water tank makes the 2006 rescue log feel painfully real.',
  },
  {
    id: 'rev-2',
    author: 'Elena Vermeulen',
    origin: 'Utrecht, Netherlands',
    visitType: 'Sunrise Visit',
    rating: 5,
    date: 'Oct 2026',
    comment:
      'We took the 04:30 AM Jeep departure. As the sun hit Merapi’s summit, our guide explained how the 2010 eruption buried this entire concrete chamber under four meters of ash. Having the Dutch audio guide beforehand added immense context.',
  },
  {
    id: 'rev-3',
    author: 'Kenji Takahashi',
    origin: 'Kyoto, Japan',
    visitType: 'Jeep Lava Tour',
    rating: 5,
    date: 'Sep 2026',
    comment:
      'Very respectful memorial preservation. Seeing the double iron doors and the cracked bathroom tiles reminded me of volcanic disaster museums in Unzen. Essential stop if you want to understand Merapi beyond just off-road adventure.',
  },
  {
    id: 'rev-4',
    author: 'Siti Rahmawati',
    origin: 'Surabaya, Indonesia',
    visitType: 'Jeep Lava Tour',
    rating: 4,
    date: 'Aug 2026',
    comment:
      'Bring a flashlight or use your phone inside the bunker chamber, and wear sturdy shoes for the volcanic gravel outside. Our Jeep driver knew the exact story of Sarjono and Pak Kenteng with great respect.',
  },
];

export interface TourPackage {
  id: string;
  name: string;
  duration: string;
  priceIdr: number;
  capacityNote: string;
  stops: string[];
  summary: string;
}

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'short-historical',
    name: 'Short Historical Route',
    duration: '1.5 – 2 Hours',
    priceIdr: 400000,
    capacityNote: 'Per Willys Jeep (up to 4 guests)',
    stops: ['Bunker Kaliadem Monument', 'Alien Stone (Batu Alien)', 'Museum Sisa Hartaku'],
    summary:
      'Focused historical circuit descending into the Kaliadem chamber, inspecting the 2010 boulder field, and viewing preserved household artifacts from Kepuharjo.',
  },
  {
    id: 'medium-heritage',
    name: 'Medium Heritage & Kali Gendol',
    duration: '2.5 – 3 Hours',
    priceIdr: 500000,
    capacityNote: 'Per Willys Jeep (up to 4 guests)',
    stops: [
      'Bunker Kaliadem Monument',
      'Kali Gendol Pyroclastic Gorge',
      'Museum Sisa Hartaku',
      'Kali Kuning River Crossing',
    ],
    summary:
      'Traces the exact 7 km path of the 2006 wedhus gembel surge along Kali Gendol with extended curatorial interpretation at the bunker.',
  },
  {
    id: 'sunrise-expedition',
    name: 'Sunrise Volcanology Expedition',
    duration: '3.5 – 4 Hours · 04:30 WIB',
    priceIdr: 650000,
    capacityNote: 'Per Willys Jeep (up to 4 guests)',
    stops: [
      'Kaliadem Sunrise Viewpoint',
      'Bunker Interior Guided Walk',
      'Petilasan Mbah Maridjan',
      'Museum Sisa Hartaku & Kali Kuning',
    ],
    summary:
      'Pre-dawn departure timed for clear views of Merapi’s smoking crater rim above Bunker Kaliadem before daytime clouds gather.',
  },
];
