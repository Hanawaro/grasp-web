import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tailwind from 'eslint-plugin-tailwindcss'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
        languageOptions: {
            globals: globals.browser,
        },
        rules: {
            'no-nested-ternary': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
            ],
            'no-restricted-syntax': [
                'error',
                {
                    selector: "MemberExpression[object.name='React'][property.name=/^use/]",
                    message: 'Хуки импортируются напрямую: import { useEffect } from "react"',
                },
            ],
        },
    },
  {
    files: ['**/*.{tsx}'],
    plugins: { tailwind },
    rules: {
      ...tailwind.configs.recommended.rules,
      'tailwindcss/classnames-order': 'off',
    },
  },
  {
    // Примитивы дизайн-системы экспортируют константы (buttonVariants и т.п.)
    // вместе с компонентами — это нормальный паттерн для UI-китов.
    files: ['src/shared/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
