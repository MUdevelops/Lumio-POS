const { handle } = require("../../ipc/handle");
const { getDb } = require("../../db/connection");
const staff = require("./service");

function registerStaffIpc() {
  handle("staff:list", { perm: "staff.manage" }, () => staff.list(getDb()));
  handle("staff:create", { perm: "staff.manage" }, (p, s) => staff.create(getDb(), s.user, p));
  handle("staff:update", { perm: "staff.manage" }, (p, s) => staff.update(getDb(), s.user, p));
  handle("staff:resetPin", { perm: "staff.manage" }, (p, s) => staff.resetPin(getDb(), s.user, p));
}
module.exports = { registerStaffIpc };
