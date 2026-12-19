/* global jest */
// Jest stand-in for the native pinning module. Reports the module as
// unavailable by default, as in Expo Go; tests can flip it with __setAvailable.
let available = false;

module.exports = {
  isSslPinningAvailable: jest.fn(() => available),
  initializeSslPinning: jest.fn(() => Promise.resolve()),
  disableSslPinning: jest.fn(() => Promise.resolve()),
  addSslPinningErrorListener: jest.fn(() => ({ remove: jest.fn() })),
  __setAvailable: (value) => {
    available = value;
  },
};
