let store = {};

module.exports = {
  async getItem(key) {
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  },
  async setItem(key, value) {
    store[key] = String(value);
  },
  async removeItem(key) {
    delete store[key];
  },
  async clear() {
    store = {};
  },
};
