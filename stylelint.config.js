export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['dist/**/*', 'node_modules/**/*'],
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html',
    },
  ],
  rules: {
    'custom-property-pattern': null,
    'selector-id-pattern': null,
    'value-keyword-case': [
      'lower',
      {
        ignoreKeywords: ['Roboto', 'Consolas', 'optimizeLegibility'],
      },
    ],
  },
}
