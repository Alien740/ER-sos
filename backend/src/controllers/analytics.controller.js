const { Op, fn, col, literal } = require('sequelize');
const { Alert } = require('../models');

exports.getStats = async (req, res) => {
  try {
    const [totalAlerts, activeAlerts, resolvedAlerts, cancelledAlerts, pendingAlerts] = await Promise.all([
      Alert.count(),
      Alert.count({ where: { status: { [Op.in]: ['pending', 'acknowledged', 'in_progress'] } } }),
      Alert.count({ where: { status: 'resolved' } }),
      Alert.count({ where: { status: 'cancelled' } }),
      Alert.count({ where: { status: 'pending' } })
    ]);

    const avgResolution = await Alert.findOne({
      attributes: [
        [
          fn(
            'AVG',
            literal('EXTRACT(EPOCH FROM (resolved_at - created_at))')
          ),
          'avg_seconds'
        ]
      ],
      where: {
        resolved_at: { [Op.ne]: null },
        status: 'resolved'
      },
      raw: true
    });

    const avgSeconds = Number(avgResolution?.avg_seconds || 0);

    res.status(200).json({
      success: true,
      data: {
        totalAlerts,
        activeAlerts,
        resolvedAlerts,
        cancelledAlerts,
        pendingAlerts,
        averageResolutionSeconds: Math.round(avgSeconds),
        averageResolutionMinutes: Number((avgSeconds / 60).toFixed(2))
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics stats'
    });
  }
};

exports.getIncidentsByType = async (req, res) => {
  try {
    const incidents = await Alert.findAll({
      attributes: ['type', [fn('COUNT', col('id')), 'count']],
      group: ['type'],
      order: [[literal('count'), 'DESC']],
      raw: true
    });

    res.status(200).json({
      success: true,
      data: { incidents }
    });
  } catch (error) {
    console.error('Get incidents by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching incidents by type'
    });
  }
};

exports.getResponseTimes = async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const rows = await Alert.findAll({
      attributes: [
        'id',
        'type',
        'priority',
        'created_at',
        'resolved_at',
        [
          literal('EXTRACT(EPOCH FROM (resolved_at - created_at))'),
          'resolution_seconds'
        ]
      ],
      where: {
        status: 'resolved',
        resolved_at: { [Op.ne]: null }
      },
      order: [['resolved_at', 'DESC']],
      limit: parseInt(limit, 10),
      raw: true
    });

    const enriched = rows.map((row) => ({
      ...row,
      resolution_minutes: Number((Number(row.resolution_seconds || 0) / 60).toFixed(2))
    }));

    const avgSeconds = enriched.length
      ? enriched.reduce((sum, row) => sum + Number(row.resolution_seconds || 0), 0) / enriched.length
      : 0;

    res.status(200).json({
      success: true,
      data: {
        averageResolutionSeconds: Math.round(avgSeconds),
        averageResolutionMinutes: Number((avgSeconds / 60).toFixed(2)),
        samples: enriched,
        count: enriched.length
      }
    });
  } catch (error) {
    console.error('Get response times error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching response times'
    });
  }
};
