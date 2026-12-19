let store = {};

module.exports = {
  AFTER_FIRST_UNLOCK: 0,
  async getItemAsync(key) {
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  },
  async setItemAsync(key, value) {
    store[key] = String(value);
  },
  async deleteItemAsync(key) {
    delete store[key];
  },
  __reset() {
    store = {};
  },
  __dump() {
    return { ...store };
  },
};
