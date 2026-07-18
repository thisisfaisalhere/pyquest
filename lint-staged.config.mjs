export default {
  '*.{js,jsx,ts,tsx}': ['oxlint --fix --deny-warnings', 'prettier --write'],
  '*.{css,json,md,html,yaml,yml}': 'prettier --write',
}
