// Single Source of Truth für Karten, Filter und das Ziel-Dropdown der Bordkarte.
export const expeditions = [
  { id: 'venus',  title: 'Venus-Wolkenstadt',     cat: 'innen',  duration: '3 Tage',     price: '420 Cr',   desc: 'Schwebende Art-Deco-Pavillons über goldenen Schwefelwolken mit Cocktail-Observatorium.' },
  { id: 'mars',   title: 'Mars-Kanäle & Oase',    cat: 'innen',  duration: '7 Tage',     price: '780 Cr',   desc: 'Gondelfahrt entlang der antiken roten Kanäle bis zu den gläsernen Gewächshäusern.' },
  { id: 'mond',   title: 'Mond-Krater-Resort',    cat: 'innen',  duration: 'Wochenende', price: '290 Cr',   desc: 'Schwereloses Tanzen im Tycho-Krater mit ungetrübtem Blick auf die blaue Erde.' },
  { id: 'saturn', title: 'Saturn-Ring-Promenade', cat: 'aussen', duration: '14 Tage',    price: '1.450 Cr', desc: 'Kreuzfahrt dicht entlang der glitzernden Eis- und Kristallringe des Ringplaneten.' },
  { id: 'titan',  title: 'Titan-Bernsteinmeer',   cat: 'aussen', duration: '18 Tage',    price: '1.890 Cr', desc: 'Expedition per Luftkissenboot über die ruhigen goldenen Seen des größten Saturnmonds.' },
  { id: 'merkur', title: 'Merkur-Sonnenwarte',    cat: 'innen',  duration: '5 Tage',     price: '640 Cr',   desc: 'Spektakuläre Sonnenaufgänge hinter Hitzeschilden aus poliertem Kupfer und Titan.' },
];

export const expeditionLabel = (e) => `${e.title} (${e.duration})`;
