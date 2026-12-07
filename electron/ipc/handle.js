const { ipcMain } = require("electron");
const session = require("../features/auth/session");
const { AppError } = require("../core/errors");

/**
 * handle("products:list", { perm: "products.view" }, (payload, session) => data)
 * - { public: true }  -> no login needed (auth screens)
 * - { perm }          -> logged-in user must hold the permission
 * Always replies { ok, data } or { ok:false, error:{ code, message } }.
 */
function handle(channel, opts, fn) {
  if (typeof opts === "function") { fn = opts; opts = {}; }
  ipcMain.handle(channel, async (_event, payload) => {
    try {
      const s = session.get();
      if (!opts.public) {
        if (!s) throw new AppError("UNAUTHENTICATED", "Please log in");
        if (opts.perm && !s.permissions.includes(opts.perm)) throw new AppError("FORBIDDEN", "You do not have permission to do this");
      }
      return { ok: true, data: await fn(payload ?? {}, s) };
    } catch (err) {
      const known = err instanceof AppError;
      if (!known) console.error(`[ipc ${channel}]`, err);
      return { ok: false, error: { code: known ? err.code : "INTERNAL", message: known ? err.message : "Something went wrong", data: known ? err.data : undefined } };
    }
  });
}
module.exports = { handle };
