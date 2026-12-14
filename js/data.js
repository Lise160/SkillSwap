/* SkillSwap – voorbeelddata (demo). In een echte versie komt dit uit een database. */

// Categorieën van diensten, verdeeld in groepen.
// `effort` = gemiddeld aantal uur dat een dienst kost.
const GROUPS = {
  huis:     'Huis & tuin',
  zorg:     'Zorg & gezin',
  beauty:   'Uiterlijk & verzorging',
  eten:     'Eten',
  leren:    'Leren & coachen',
  digitaal: 'Digitaal & creatief',
  repareren:'Repareren & vervoer',
  papier:   'Papierwerk & taal',
};

const CATEGORIES = {
  // Huis & tuin
  tuin:       { label: 'Tuinieren',            group: 'huis', color: '#CFE3B5', effort: 3 },
  klussen:    { label: 'Klussen',              group: 'huis', color: '#F6DF85', effort: 2.5 },
  schilderen: { label: 'Schilderen',           group: 'huis', color: '#DCE7F7', effort: 4 },
  schoonmaak: { label: 'Schoonmaken',          group: 'huis', color: '#CFE9E6', effort: 3 },
  ramen:      { label: 'Ramen wassen',         group: 'huis', color: '#D6ECF3', effort: 1.5 },
  meubels:    { label: 'Meubels in elkaar zetten', group: 'huis', color: '#EFE0C9', effort: 1.5 },
  verhuizen:  { label: 'Verhuizen',            group: 'huis', color: '#EBDDC5', effort: 4 },
  planten:    { label: 'Planten water geven',  group: 'huis', color: '#DDEFC9', effort: 0.5 },
  interieur:  { label: 'Interieuradvies',      group: 'huis', color: '#F1E1D2', effort: 1.5 },
  // Zorg & gezin
  oppas:      { label: 'Oppassen',             group: 'zorg', color: '#F9D3E3', effort: 4 },
  hond:       { label: 'Hond uitlaten',        group: 'zorg', color: '#D9F0C4', effort: 1 },
  huisdier:   { label: 'Op huisdieren passen', group: 'zorg', color: '#E6F2CF', effort: 2 },
  boodschappen:{ label: 'Boodschappen doen',   group: 'zorg', color: '#F3E6C4', effort: 1 },
  gezelschap: { label: 'Gezelschap voor ouderen', group: 'zorg', color: '#F5DCCB', effort: 2 },
  // Uiterlijk & verzorging
  haar:       { label: 'Haar knippen',         group: 'beauty', color: '#D8D0F5', effort: 1 },
  nagels:     { label: 'Nagels',               group: 'beauty', color: '#F6C7D9', effort: 1.5 },
  makeup:     { label: 'Make-up',              group: 'beauty', color: '#F8D5DD', effort: 1 },
  vlechten:   { label: 'Haar vlechten',        group: 'beauty', color: '#E5DAF3', effort: 2 },
  // Eten
  koken:      { label: 'Koken',                group: 'eten', color: '#F7CDB0', effort: 2 },
  bakken:     { label: 'Taarten bakken',       group: 'eten', color: '#F9DCC0', effort: 2 },
  mealprep:   { label: 'Maaltijden voorbereiden', group: 'eten', color: '#F2D9B5', effort: 3 },
  // Leren & coachen
  bijles:     { label: 'Bijles',               group: 'leren', color: '#E3DAF7', effort: 1.5 },
  taal:       { label: 'Taalles',              group: 'leren', color: '#DCD6F7', effort: 1.5 },
  muziek:     { label: 'Muziekles',            group: 'leren', color: '#EAD6F2', effort: 1 },
  sport:      { label: 'Sporttraining',        group: 'leren', color: '#D2EBDD', effort: 1 },
  sollicitatie:{ label: 'Sollicitatiehulp', group: 'leren', color: '#DFE3F4', effort: 1.5 },
  // Digitaal & creatief
  it:         { label: 'Computerhulp',         group: 'digitaal', color: '#C9E4F5', effort: 1.5 },
  telefoon:   { label: 'Smartphonehulp', group: 'digitaal', color: '#CFE0F7', effort: 1 },
  website:    { label: 'Website maken',        group: 'digitaal', color: '#C5DDF0', effort: 4 },
  foto:       { label: 'Fotografie',           group: 'digitaal', color: '#F3E3A1', effort: 2 },
  video:      { label: 'Video bewerken',       group: 'digitaal', color: '#F0E2B0', effort: 3 },
  ontwerp:    { label: 'Ontwerpen (logo, flyer)', group: 'digitaal', color: '#F7E7B8', effort: 2.5 },
  socials:    { label: 'Social-mediahulp', group: 'digitaal', color: '#F5D9E8', effort: 1.5 },
  // Repareren & vervoer
  fiets:      { label: 'Fietsreparatie',       group: 'repareren', color: '#BFD6EA', effort: 1 },
  naaien:     { label: 'Kleding repareren',    group: 'repareren', color: '#F4D4C8', effort: 1.5 },
  elektronica:{ label: 'Elektronica repareren', group: 'repareren', color: '#D3DCE6', effort: 1.5 },
  auto:       { label: 'Auto wassen',          group: 'repareren', color: '#CBE0E8', effort: 1 },
  vervoer:    { label: 'Iemand wegbrengen',    group: 'repareren', color: '#D7E4D2', effort: 1 },
  // Papierwerk & taal
  administratie:{ label: 'Administratie & formulieren', group: 'papier', color: '#E8E3D3', effort: 1.5 },
  belasting:  { label: 'Belastingaangifte', group: 'papier', color: '#E2E8D0', effort: 2 },
  vertalen:   { label: 'Vertalen',             group: 'papier', color: '#DDE5F0', effort: 1.5 },
  teksten:    { label: 'Teksten nakijken',     group: 'papier', color: '#EDE3EF', effort: 1 },
};

// Wijken in en rond Arnhem met een (benaderde) positie in km t.o.v. het centrum.
const WIJKEN = {
  'Centrum':           [0, 0],
  'Spijkerkwartier':   [0.8, 0.6],
  'Klarendal':         [1.2, 1.3],
  'Burgemeesterswijk': [-1.1, 1.5],
  'Geitenkamp':        [2.4, 1.9],
  'Presikhaaf':        [3.1, 0.8],
  'Malburgen':         [1.1, -1.8],
  'Rijkerswoerd':      [1.0, -4.1],
  'Schuytgraaf':       [-1.6, -4.6],
  'Velp':              [4.6, 1.5],
};

const USERS = [
  {
    id: 'nicolle', name: 'Nicolle', age: 23, wijk: 'Spijkerkwartier', since: 2026,
    bio: 'Student geneeskunde en werk in een café. Ik heb jaren in een schoonheidssalon gewerkt en pas al sinds mijn 16e op kinderen. Mijn nieuwe appartement moet nog flink opgeknapt worden!',
    offers: ['nagels', 'haar', 'oppas', 'makeup'], wants: ['klussen', 'schoonmaak', 'verhuizen', 'fiets', 'meubels'],
    verified: ['nagels', 'oppas'],
    proof: { nagels: 'Werkgeversverklaring van de schoonheidssalon (3 jaar)', oppas: 'Verklaring Omtrent het Gedrag (VOG) en 2 referenties van ouders' },
    emoji: true, education: 'Ervaring schoonheidssalon (3 jaar)',
    rating: 4.9, reviewCount: 14,
    reviews: [
      { name: 'Youssef', stars: 5, text: 'Super gezellig en mijn vriendin was heel blij met haar nagels.' },
      { name: 'Sanne', stars: 5, text: 'Heeft op mijn zoontje gepast, echt een aanrader!' },
    ],
    avatar: { bg: '#F9D3E3', skin: '#F2C9A8', hair: 'long', hairColor: '#6B4A2F', shirt: '#163D2E' },
  },
  {
    id: 'tim', name: 'Tim', age: 34, wijk: 'Velp', since: 2026,
    bio: 'Hovenier in hart en nieren. Ik werkte jaren in het bedrijf van mijn oom en wil binnenkort mijn eigen bedrijf starten. Vader van twee dochters.',
    offers: ['tuin', 'klussen', 'schilderen', 'planten'], wants: ['it', 'oppas', 'foto', 'website', 'ontwerp'],
    verified: ['tuin'],
    proof: { tuin: 'Foto\'s van 6 aangelegde tuinen en een referentie van zijn oom' }, education: 'HBO Bedrijfskunde, 10 jaar hovenierservaring',
    rating: 4.8, reviewCount: 22,
    reviews: [
      { name: 'Daan', stars: 5, text: 'Mijn tuin was in een middag weer netjes. Vakman!' },
      { name: 'Lotte', stars: 4, text: 'Goede tips gekregen voor mijn balkonplanten.' },
    ],
    avatar: { bg: '#CFE3B5', skin: '#E9B98F', hair: 'short', hairColor: '#C9A15B', shirt: '#2B2B2B' },
  },
  {
    id: 'youssef', name: 'Youssef', age: 31, wijk: 'Klarendal', since: 2026,
    bio: 'Fietsenmaker van beroep, klusser in het weekend. Geen lekke band of kapotte kast is veilig voor mij. Ik kook zelf helaas erg slecht...',
    offers: ['fiets', 'klussen', 'verhuizen', 'meubels'], wants: ['koken', 'it', 'nagels', 'haar', 'mealprep'],
    verified: ['fiets'],
    proof: { fiets: 'Diploma MBO Fietstechniek' }, education: 'MBO Fietstechniek',
    rating: 4.7, reviewCount: 31,
    reviews: [
      { name: 'Nicolle', stars: 5, text: 'Mijn fiets rijdt weer als nieuw.' },
      { name: 'Fatima', stars: 4, text: 'Kast netjes opgehangen, kwam op tijd.' },
    ],
    avatar: { bg: '#BFD6EA', skin: '#B9835A', hair: 'curly', hairColor: '#1E1A17', shirt: '#E07B39' },
  },
  {
    id: 'sanne', name: 'Sanne', age: 27, wijk: 'Presikhaaf', since: 2026,
    bio: 'Docent wiskunde en fanatiek thuiskok. Moeder van een zoontje van 4. Ik zoek iemand die mijn haar kan bijwerken en me helpt met mijn moestuin.',
    offers: ['bijles', 'koken', 'bakken'], wants: ['haar', 'tuin', 'oppas', 'vlechten'],
    verified: ['bijles'],
    proof: { bijles: 'Diploma lerarenopleiding wiskunde' },
    emoji: true, education: 'Lerarenopleiding wiskunde',
    rating: 5.0, reviewCount: 9,
    reviews: [
      { name: 'Bram', stars: 5, text: 'Dankzij Sanne heb ik mijn statistiek-tentamen gehaald!' },
    ],
    avatar: { bg: '#E3DAF7', skin: '#F5D3B8', hair: 'bun', hairColor: '#A0522D', shirt: '#5E8C6A' },
  },
  {
    id: 'lotte', name: 'Lotte', age: 22, wijk: 'Centrum', since: 2026,
    bio: 'Fotografiestudent aan ArtEZ. Ik laat graag honden uit en maak mooie portretfoto\'s. Mijn fiets maakt rare geluiden...',
    offers: ['foto', 'hond', 'video', 'huisdier'], wants: ['nagels', 'fiets', 'naaien', 'makeup'],
    verified: [],
    emoji: true, education: 'ArtEZ Fotografie (2e jaar)',
    rating: 4.6, reviewCount: 6,
    reviews: [
      { name: 'Tim', stars: 5, text: 'Prachtige foto\'s gemaakt voor mijn website.' },
    ],
    avatar: { bg: '#F3E3A1', skin: '#F2C9A8', hair: 'long', hairColor: '#E3B765', shirt: '#D86FA8' },
  },
  {
    id: 'daan', name: 'Daan', age: 29, wijk: 'Geitenkamp', since: 2026,
    bio: 'Ik werk als developer en help graag met je laptop, wifi of website. Sterke armen voor een verhuizing heb ik ook.',
    offers: ['it', 'verhuizen', 'website', 'telefoon'], wants: ['tuin', 'koken', 'schoonmaak', 'mealprep'],
    verified: ['it', 'website'],
    proof: { it: 'Diploma HBO Informatica', website: 'Portfolio met 4 gemaakte websites' }, education: 'HBO Informatica',
    rating: 4.8, reviewCount: 17,
    reviews: [
      { name: 'Tim', stars: 5, text: 'Heeft in een avond een website voor me opgezet.' },
    ],
    avatar: { bg: '#C9E4F5', skin: '#E9B98F', hair: 'short', hairColor: '#3B2A20', shirt: '#163D2E' },
  },
  {
    id: 'fatima', name: 'Fatima', age: 36, wijk: 'Malburgen', since: 2026,
    bio: 'Naaister met een eigen atelier aan huis. Een broek inkorten of een rits vervangen doe ik zo. Ik zoek hulp bij klussen in huis en bijles voor mijn dochter.',
    offers: ['naaien', 'koken', 'vlechten'], wants: ['klussen', 'bijles', 'it', 'administratie', 'taal'],
    verified: ['naaien'],
    proof: { naaien: 'Diploma Modevakschool en foto\'s uit haar atelier' },
    emoji: true, education: 'Modevakschool',
    rating: 4.9, reviewCount: 12,
    reviews: [
      { name: 'Lotte', stars: 5, text: 'Mijn favoriete jas is weer helemaal heel.' },
    ],
    avatar: { bg: '#F4D4C8', skin: '#C68B5E', hair: 'scarf', hairColor: '#5E8C6A', shirt: '#F6DF85' },
  },
  {
    id: 'bram', name: 'Bram', age: 25, wijk: 'Schuytgraaf', since: 2026,
    bio: 'Schilder in opleiding. Ik oefen graag bij mensen thuis: muren, kozijnen, deuren. Mijn haar kan wel een knipbeurt gebruiken.',
    offers: ['schilderen', 'klussen', 'sport', 'auto'], wants: ['haar', 'foto', 'bijles', 'sollicitatie'],
    verified: [], education: 'MBO Schilderen (in opleiding)',
    rating: 4.5, reviewCount: 4,
    reviews: [
      { name: 'Sanne', stars: 4, text: 'Netjes gewerkt en goed afgeplakt.' },
    ],
    avatar: { bg: '#DCE7F7', skin: '#F5D3B8', hair: 'short', hairColor: '#8A5A3B', shirt: '#8FA83A' },
  },
  {
    id: 'emma', name: 'Emma', age: 26, wijk: 'Burgemeesterswijk', since: 2026,
    bio: 'Ik werk als juridisch medewerker en ben goed met formulieren, brieven en teksten. Ik spreek ook Engels en Spaans. Thuis staan alle kasten nog in dozen...',
    offers: ['administratie', 'vertalen', 'teksten', 'belasting'], wants: ['meubels', 'klussen', 'bakken', 'interieur'],
    verified: ['administratie'],
    proof: { administratie: 'Diploma HBO Rechten' },
    education: 'HBO Rechten', rating: 4.9, reviewCount: 11,
    reviews: [
      { name: 'Fatima', stars: 5, text: 'Heeft me geholpen met de toeslagen. Wat een rust!' },
    ],
    avatar: { bg: '#E2E8D0', skin: '#F5D3B8', hair: 'long', hairColor: '#2E2018', shirt: '#7A5CC2' },
  },
  {
    id: 'kees', name: 'Kees', age: 67, wijk: 'Rijkerswoerd', since: 2026,
    bio: 'Gepensioneerd elektricien. Ik repareer graag lampen, radio\'s en koffiezetapparaten. Van mijn smartphone snap ik alleen helaas niet zoveel.',
    offers: ['elektronica', 'klussen', 'vervoer'], wants: ['telefoon', 'it', 'gezelschap', 'boodschappen'],
    verified: ['elektronica'],
    proof: { elektronica: 'Vakdiploma elektrotechniek en 40 jaar werkervaring' },
    education: '40 jaar elektricien', rating: 4.8, reviewCount: 19,
    reviews: [
      { name: 'Bram', stars: 5, text: 'Mijn oude versterker doet het weer, ongelofelijk.' },
    ],
    avatar: { bg: '#D3DCE6', skin: '#F0C8A6', hair: 'short', hairColor: '#C8C8C8', shirt: '#3A5A7A' },
  },
  {
    id: 'mila', name: 'Mila', age: 21, wijk: 'Centrum', since: 2026,
    bio: 'Ik studeer communicatie en maak logo\'s, flyers en posts voor social media. Ik zoek iemand die me leert koken, want ik eet elke dag pasta.',
    offers: ['ontwerp', 'socials', 'makeup'], wants: ['koken', 'mealprep', 'muziek', 'fiets'],
    verified: [],
    education: 'HBO Communicatie (3e jaar)', rating: 4.6, reviewCount: 5,
    reviews: [
      { name: 'Tim', stars: 5, text: 'Mooi logo voor mijn hoveniersbedrijf gemaakt!' },
    ],
    avatar: { bg: '#F5D9E8', skin: '#E9B98F', hair: 'bun', hairColor: '#1E1A17', shirt: '#D9F27E' },
    emoji: true,
  },
  {
    id: 'ahmed', name: 'Ahmed', age: 41, wijk: 'Presikhaaf', since: 2026,
    bio: 'Gitaarleraar en vader van drie. Ik geef graag muziekles en help met het wassen van je auto. Mijn kinderen hebben hulp nodig met Nederlands en rekenen.',
    offers: ['muziek', 'auto', 'taal'], wants: ['bijles', 'teksten', 'administratie', 'oppas'],
    verified: ['muziek'],
    proof: { muziek: 'Diploma conservatorium (gitaar)' },
    education: 'Conservatorium', rating: 4.7, reviewCount: 8,
    reviews: [
      { name: 'Sanne', stars: 5, text: 'Mijn zoontje vindt de gitaarles geweldig.' },
    ],
    avatar: { bg: '#EAD6F2', skin: '#B9835A', hair: 'short', hairColor: '#1E1A17', shirt: '#E07B39' },
  },
];
