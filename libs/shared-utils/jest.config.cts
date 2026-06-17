module.exports = {
  displayName: 'shared-utils',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  resetModules: false,
  resetMocks: false,
  transform: {
    '^.+\\.[tj]s$': ['babel-jest', { presets: ['@nx/js/babel'] }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/libs/shared-utils',
};
