const { Router } = require("express");
const asyncHandler = require("../middlewares/asyncHandler");
const controller = require("../controllers/setup.controller");

const router = Router();

router.post("/tenant", asyncHandler(controller.setupTenant));

module.exports = router;
