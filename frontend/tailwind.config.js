module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      backdropBlur: {
        xs: '2px',
      },
      colors: {
        surface: 'rgba(255, 255, 255, 0.1)',
        'surface-dark': 'rgba(0, 0, 0, 0.1)',
        primary: '#8b5cf6',
        secondary: '#f59e0b',
      },
    },
  },
  plugins: [],
}
