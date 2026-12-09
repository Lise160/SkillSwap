/* SkillSwap – voorbeelddata (demo). In een echte versie komt dit uit een database. */

// Categorieën van diensten. `effort` = gemiddeld aantal uur dat een dienst kost.
const CATEGORIES = {
  tuin:       { label: 'Tuinieren',         color: '#CFE3B5', effort: 3 },
  oppas:      { label: 'Oppassen',          color: '#F9D3E3', effort: 4 },
  haar:       { label: 'Haar knippen',      color: '#D8D0F5', effort: 1 },
  nagels:     { label: 'Nagels',            color: '#F6C7D9', effort: 1.5 },
  klussen:    { label: 'Klussen',           color: '#F6DF85', effort: 2.5 },
  fiets:      { label: 'Fietsreparatie',    color: '#BFD6EA', effort: 1 },
  schoonmaak: { label: 'Schoonmaken',       color: '#CFE9E6', effort: 3 },
  koken:      { label: 'Koken',             color: '#F7CDB0', effort: 2 },
  bijles:     { label: 'Bijles',            color: '#E3DAF7', effort: 1.5 },
  it:         { label: 'Computerhulp',      color: '#C9E4F5', effort: 1.5 },
  verhuizen:  { label: 'Verhuizen',         color: '#EBDDC5', effort: 4 },
  foto:       { label: 'Fotografie',        color: '#F3E3A1', effort: 2 },
  hond:       { label: 'Hond uitlaten',     color: '#D9F0C4', effort: 1 },
  naaien:     { label: 'Kleding repareren', color: '#F4D4C8', effort: 1.5 },
  schilderen: { label: 'Schilderen',        color: '#DCE7F7', effort: 4 },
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
    offers: ['nagels', 'haar', 'oppas'], wants: ['klussen', 'schoonmaak', 'verhuizen', 'fiets'],
    verified: ['nagels', 'oppas'], education: 'Ervaring schoonheidssalon (3 jaar)',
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
    offers: ['tuin', 'klussen', 'schilderen'], wants: ['it', 'oppas', 'foto'],
    verified: ['tuin'], education: 'HBO Bedrijfskunde, 10 jaar hovenierservaring',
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
    offers: ['fiets', 'klussen', 'verhuizen'], wants: ['koken', 'it', 'nagels', 'haar'],
    verified: ['fiets'], education: 'MBO Fietstechniek',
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
    offers: ['bijles', 'koken'], wants: ['haar', 'tuin', 'oppas'],
    verified: ['bijles'], education: 'Lerarenopleiding wiskunde',
    rating: 5.0, reviewCount: 9,
    reviews: [
      { name: 'Bram', stars: 5, text: 'Dankzij Sanne heb ik mijn statistiek-tentamen gehaald!' },
    ],
    avatar: { bg: '#E3DAF7', skin: '#F5D3B8', hair: 'bun', hairColor: '#A0522D', shirt: '#5E8C6A' },
  },
  {
    id: 'lotte', name: 'Lotte', age: 22, wijk: 'Centrum', since: 2026,
    bio: 'Fotografiestudent aan ArtEZ. Ik laat graag honden uit en maak mooie portretfoto\'s. Mijn fiets maakt rare geluiden...',
    offers: ['foto', 'hond'], wants: ['nagels', 'fiets', 'naaien'],
    verified: [], education: 'ArtEZ Fotografie (2e jaar)',
    rating: 4.6, reviewCount: 6,
    reviews: [
      { name: 'Tim', stars: 5, text: 'Prachtige foto\'s gemaakt voor mijn website.' },
    ],
    avatar: { bg: '#F3E3A1', skin: '#F2C9A8', hair: 'long', hairColor: '#E3B765', shirt: '#D86FA8' },
  },
  {
    id: 'daan', name: 'Daan', age: 29, wijk: 'Geitenkamp', since: 2026,
    bio: 'Ik werk als developer en help graag met je laptop, wifi of website. Sterke armen voor een verhuizing heb ik ook.',
    offers: ['it', 'verhuizen'], wants: ['tuin', 'koken', 'schoonmaak'],
    verified: ['it'], education: 'HBO Informatica',
    rating: 4.8, reviewCount: 17,
    reviews: [
      { name: 'Tim', stars: 5, text: 'Heeft in een avond een website voor me opgezet.' },
    ],
    avatar: { bg: '#C9E4F5', skin: '#E9B98F', hair: 'short', hairColor: '#3B2A20', shirt: '#163D2E' },
  },
  {
    id: 'fatima', name: 'Fatima', age: 36, wijk: 'Malburgen', since: 2026,
    bio: 'Naaister met een eigen atelier aan huis. Een broek inkorten of een rits vervangen doe ik zo. Ik zoek hulp bij klussen in huis en bijles voor mijn dochter.',
    offers: ['naaien', 'koken'], wants: ['klussen', 'bijles', 'it'],
    verified: ['naaien'], education: 'Modevakschool',
    rating: 4.9, reviewCount: 12,
    reviews: [
      { name: 'Lotte', stars: 5, text: 'Mijn favoriete jas is weer helemaal heel.' },
    ],
    avatar: { bg: '#F4D4C8', skin: '#C68B5E', hair: 'scarf', hairColor: '#5E8C6A', shirt: '#F6DF85' },
  },
  {
    id: 'bram', name: 'Bram', age: 25, wijk: 'Schuytgraaf', since: 2026,
    bio: 'Schilder in opleiding. Ik oefen graag bij mensen thuis: muren, kozijnen, deuren. Mijn haar kan wel een knipbeurt gebruiken.',
    offers: ['schilderen', 'klussen'], wants: ['haar', 'foto', 'bijles'],
    verified: [], education: 'MBO Schilderen (in opleiding)',
    rating: 4.5, reviewCount: 4,
    reviews: [
      { name: 'Sanne', stars: 4, text: 'Netjes gewerkt en goed afgeplakt.' },
    ],
    avatar: { bg: '#DCE7F7', skin: '#F5D3B8', hair: 'short', hairColor: '#8A5A3B', shirt: '#8FA83A' },
  },
];
