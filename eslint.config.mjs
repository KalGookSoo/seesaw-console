import js from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import globals from 'globals';

const eslintConfig = [
  js.configs.recommended,
  {
    ignores: ['dist/**', 'node_modules/**', 'public/sw.js']
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true
        }
      },
      globals: {
        ...globals.browser,
        ...globals.es2024,
        React: 'readonly'
      }
    },
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off'
    }
  }
];

export default eslintConfig;
