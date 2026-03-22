module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    'postcss-preset-env': {
      browsers: [
        'chrome>=100',
        'edge>=100',
        'firefox>=100',
        'safari>=15.4',
        'opera>=100',
        '>0.2%',
        'not ie <= 11',
        'not dead',
      ],
    },
  },
};
