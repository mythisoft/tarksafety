import ActivityLog from '../models/ActivityLog.js';

export async function createLog(req, res, next) {
  try {
    const log = await ActivityLog.create({
      ...req.body,
      admin: req.admin?._id || req.body.admin,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent')
    });
    res.status(201).json(log);
  } catch (e) {
    next(e);
  }
}

export async function getLogs(req, res, next) {
  try {
    const { 
      page = 1, 
      limit = 50, 
      action, 
      entity, 
      admin, 
      status,
      startDate,
      endDate,
      search
    } = req.query;

    const query = {};
    
    if (action) query.action = action;
    if (entity) query.entity = entity;
    if (admin) query.admin = admin;
    if (status) query.status = status;
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { details: { $regex: search, $options: 'i' } }
      ];
    }

    const logs = await ActivityLog.find(query)
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await ActivityLog.countDocuments(query);

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (e) {
    next(e);
  }
}

export async function getLogById(req, res, next) {
  try {
    const log = await ActivityLog.findById(req.params.id)
      .populate('admin', 'name email');
    
    if (!log) {
      return res.status(404).json({ message: 'Log entry not found' });
    }
    
    res.json(log);
  } catch (e) {
    next(e);
  }
}

export async function updateLog(req, res, next) {
  try {
    const log = await ActivityLog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!log) {
      return res.status(404).json({ message: 'Log entry not found' });
    }
    
    res.json(log);
  } catch (e) {
    next(e);
  }
}

export async function deleteLog(req, res, next) {
  try {
    const log = await ActivityLog.findByIdAndDelete(req.params.id);
    
    if (!log) {
      return res.status(404).json({ message: 'Log entry not found' });
    }
    
    res.json({ message: 'Log entry deleted successfully' });
  } catch (e) {
    next(e);
  }
}

export async function deleteLogsBulk(req, res, next) {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Invalid log IDs provided' });
    }
    
    const result = await ActivityLog.deleteMany({ _id: { $in: ids } });
    
    res.json({ 
      message: `${result.deletedCount} log entries deleted successfully`,
      deletedCount: result.deletedCount 
    });
  } catch (e) {
    next(e);
  }
}

export async function getLogStats(req, res, next) {
  try {
    const stats = await ActivityLog.aggregate([
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const entityStats = await ActivityLog.aggregate([
      {
        $group: {
          _id: '$entity',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const recentActivity = await ActivityLog.find()
      .populate('admin', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      actionStats: stats,
      entityStats,
      recentActivity
    });
  } catch (e) {
    next(e);
  }
}