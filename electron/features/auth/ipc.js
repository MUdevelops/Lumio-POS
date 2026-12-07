const { handle } = require("../../ipc/handle");
const { getDb } = require("../../db/connection");
const auth = require("./service");

function registerAuthIpc() {
  handle("auth:status", { public: true }, () => auth.getStatus(getDb()));
  handle("auth:setup", { public: true }, (p) => auth.completeSetup(getDb(), p));
  handle("auth:users", { public: true }, () => auth.listLoginUsers(getDb()));
  handle("auth:login", { public: true }, (p) => auth.login(getDb(), p));
  handle("auth:me", { public: true }, () => auth.me(getDb()));
  handle("auth:logout", { public: true }, () => auth.logout(getDb()));
  handle("auth:changePin", (p) => auth.changeOwnPin(getDb(), p));
}
module.exports = { registerAuthIpc };
