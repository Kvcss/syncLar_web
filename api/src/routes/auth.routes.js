const { Router } = require("express");
const asyncHandler = require("../middlewares/asyncHandler");
const controller = require("../controllers/auth.controller");
const { authRequired } = require("../middlewares/auth");

const router = Router();

router.post("/register-admin", asyncHandler(controller.registerAdmin));
router.post("/login", asyncHandler(controller.login));
router.get("/me", authRequired, asyncHandler(controller.me));
router.post("/change-password", authRequired, asyncHandler(controller.changePassword));

module.exports = router;
