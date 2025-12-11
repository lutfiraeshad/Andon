const { sequelize } = require('../models');

async function getFollowups(query) {
  const { startDate, endDate } = query;

  if (!startDate || !endDate) {
    throw new Error('startDate & endDate must be provided');
  }

  const [rows] = await sequelize.query(
    `
    SELECT 
      e.fid,
      v.fline,
      v.fmc_name,
      v.ferror_name,
      v.fstart_time,
      e.freal_prob,
      v.foperator,
      v.fdur,
      e.fpermanet_cm,
      e.fpermanet_cm_lama,
      e.fyokoten
    FROM v_current_error_2 v
    LEFT JOIN tb_error_log_2 e
      ON v.fid = e.fid
    WHERE DATE(v.fstart_time) BETWEEN :startDate AND :endDate
    ORDER BY v.fid ASC
    `,
    { replacements: { startDate, endDate } }
  );

  const filtered = rows.filter((item) => {
    try {
      const arr = JSON.parse(item.fpermanet_cm || '[]');
      return arr.length > 0;
    } catch {
      return false;
    }
  });

  return {
    message: 'Success to get contermeasure followup',
    data: filtered,
  };
}

module.exports = { getFollowups };
