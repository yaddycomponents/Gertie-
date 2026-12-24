import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import gertie from './scripts/lint-rules.mjs'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // Borrowed code (npm run bits) keeps its author's style.
  globalIgnores(['dist', 'frames', 'out', 'src/vendor']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  // The house rules. Everything that moves must be smooth; scenes also stay on the theme
  // and on the clock.
  { files: ['src/**/*.{js,jsx}'], plugins: { gertie }, rules: { 'gertie/smooth': 'error' } },
  { files: ['src/scenes/**/*.{js,jsx}'], plugins: { gertie }, rules: { 'gertie/theme': 'error', 'gertie/clock': 'error' } },
])
