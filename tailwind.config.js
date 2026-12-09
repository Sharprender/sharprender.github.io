// Farben kommen aus den CSS-Variablen in css/base.css (eine Quelle der Wahrheit);
// <alpha-value> erlaubt Klassen wie bg-navy/80.
const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './partials/**/*.html', './js/**/*.js'],
  theme: {
    extend: {
      colors: {
        ivory: c('ivory'), ivoryDark: c('ivory-dark'),
        copper: c('copper'), copperDark: c('copper-dark'),
        bronze: c('bronze'), bronzeInk: c('bronze-ink'),
        navy: c('navy'), navyDeep: c('navy-deep'),
      },
      fontFamily: {
        display: ['"Bungee Inline"', 'cursive'],
        heading: ['"Oswald"', 'sans-serif'],
        body: ['"Josefin Sans"', 'sans-serif'],
      },
      boxShadow: {
        pulp: '5px 5px 0 rgb(var(--navy))',
        'pulp-sm': '3px 3px 0 rgb(var(--navy))',
        'pulp-copper': '5px 5px 0 rgb(var(--copper))',
      },
    },
  },
};
