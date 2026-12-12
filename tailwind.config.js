/** Tailwind config: scans every page and the JS renderers for class names. */
module.exports = {
  content: ['./*.html', './jobs/*.html', './results/*.html', './admit-cards/*.html', './answer-keys/*.html', './admissions/*.html', './scholarships/*.html', './syllabus/*.html', './categories/*.html', './assets/js/*.js', './scripts/templates.js'],
  theme: {
    extend: {
      colors: { navy: '#142B4F', brand: '#2456A6', saffron: '#F59E0B', page: '#F5F7FB', ink: '#1B2438' },
      fontFamily: { sans: ['"Noto Sans Devanagari"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(20,43,79,.06), 0 4px 14px rgba(20,43,79,.06)' }
    }
  },
  plugins: []
};
