module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', ['CHORE', 'SETUP', 'CONFIG', 'BUILD', 'DOCS']],
    'type-case': [2, 'always', 'upper-case'],
    'subject-empty': [2, 'never'],
    'subject-case': [2, 'always', ['lower-case', 'sentence-case']],
  },
};
