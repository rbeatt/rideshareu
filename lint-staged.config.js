module.exports = {
  '**/*.{js,jsx,ts,tsx,md,json}': [
    (filenames) => `npm run format ${filenames.join(' ')}`,
    () => 'npm run lint',
  ],
};
