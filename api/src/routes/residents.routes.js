const { Router } = require("express");
const asyncHandler = require("../middlewares/asyncHandler");
const controller = require("../controllers/residents.controller");
const { authRequired } = require("../middlewares/auth");
const { requirePermission } = require("../middlewares/permissions");
const { PERMS } = require("../lib/permissions");

const router = Router();

router.use(authRequired);

router.get("/", requirePermission(PERMS.RESIDENTS_READ), asyncHandler(controller.list));
router.post("/", requirePermission(PERMS.RESIDENTS_WRITE), asyncHandler(controller.create));
router.put("/:id", requirePermission(PERMS.RESIDENTS_WRITE), asyncHandler(controller.update));
router.delete("/:id", requirePermission(PERMS.RESIDENTS_WRITE), asyncHandler(controller.remove));

module.exports = router;
