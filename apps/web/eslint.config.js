import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
  js.configs.recommended,
  {
    files: ['***.test.{js,jsx}', '**/*.spec.{js,jsx}'],
    rules: {
      'no-console': 'off',
      'no-unused-vars': 'off'
    }
  },
  {
    files: ['vite.config.js', 'eslint.config.js'],
    rules: {
      'no-undef': 'off'
    }
  },
  {
    ignores: [
      'dist/',
      'build/',
      'node_modules/',
      '*.min.js',
      'coverage/',
      'public/',
      '*.config.js'
    ]
  }
];
