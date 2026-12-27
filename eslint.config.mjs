import firebaseSecurityRules from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**', 'dev-dist/**', 'node_modules/**', '.offline-tmp/**'],
  },
  firebaseSecurityRules.configs['flat/recommended'],
];
