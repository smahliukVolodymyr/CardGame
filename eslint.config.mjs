import next from 'eslint-config-next/core-web-vitals'
const config = [
  ...next,
  {
    rules: {
      '@next/next/no-html-link-for-pages': 'off',
      'no-undef': 'error',
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  { ignores: ['.next/**', 'node_modules/**'] },
]

export default config
