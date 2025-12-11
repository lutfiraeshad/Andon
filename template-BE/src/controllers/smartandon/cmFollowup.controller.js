const service = require('../../services/cmFollowup.service');

async function getFollowups(req, res) {
  try {
    const result = await service.getFollowups(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({
      code: 500,
      message: err.message,
    });
  }
}

module.exports = { getFollowups };
