const dashboardService = require('../services/dashboardService');

async function getDashboard(req, res) {
  res.json(await dashboardService.getDashboard(req.user._id));
}

module.exports = { getDashboard };
