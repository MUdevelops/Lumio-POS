// The desktop app has one signed-in user at a time; the session lives in the main process.
let current = null;
module.exports = {
  get: () => current,
  set: (s) => { current = s; },
  clear: () => { current = null; },
};
