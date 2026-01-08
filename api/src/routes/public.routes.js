const { Router } = require("express");

const router = Router();

router.get("/tenant", (req, res) => {
  // resolveTenant já rodou, então req.tenant existe
  res.json({
    id: req.tenant.id,
    name: req.tenant.name,
    slug: req.tenant.slug,
    primaryDomain: req.tenant.primaryDomain,
  });
});

module.exports = router;
