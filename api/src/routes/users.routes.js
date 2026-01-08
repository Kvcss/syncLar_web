const { Router } = require("express");
const asyncHandler = require("../middlewares/asyncHandler");
const controller = require("../controllers/users.controller");
const { authRequired } = require("../middlewares/auth");
const { requirePermission } = require("../middlewares/permissions");
const { PERMS } = require("../lib/permissions");

const router = Router();

router.use(authRequired, requirePermission(PERMS.USERS_MANAGE));

router.get("/", asyncHandler(controller.list));
router.post("/", asyncHandler(controller.create));
router.post("/:id/reset-password", asyncHandler(controller.resetPassword));
router.patch("/:id/active", asyncHandler(controller.setActive));

module.exports = router;
