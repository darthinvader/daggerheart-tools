/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    includeOnly: '^src',
  },
  forbidden: [
    // runtime circular dependencies (type-only cycles are harmless)
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true, dependencyTypesNot: ['type-only'] },
    },
    // prefer ts/tsx in src
    {
      name: 'no-js-in-src',
      severity: 'warn',
      from: { path: '^src' },
      to: { path: '\\.(js|jsx)$' },
    },
  ],
};
