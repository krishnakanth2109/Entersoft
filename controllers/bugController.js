const Bug = require('../models/bugModel');
const User = require('../models/userModel');

// @desc    Get all bugs
// @route   GET /api/bugs
exports.getBugs = async (req, res, next) => {
  try {
    let query;
    // If user is Admin, they can see all bugs
    // If user is Reporter, they can only see bugs they reported
    if (req.user.role === 'Admin') {
      query = Bug.find().populate('reportedBy', 'username');
    } else {
      query = Bug.find({ reportedBy: req.user.id }).populate('reportedBy', 'username');
    }

    // Search and Filter
    const { status, severity, search } = req.query;
    if (status) {
        query = query.where('status').equals(status);
    }
    if (severity) {
        query = query.where('severity').equals(severity);
    }
    if (search) {
        query = query.where('title').regex(search, 'i'); // Case-insensitive search
    }

    const bugs = await query;
    res.status(200).json({ success: true, count: bugs.length, data: bugs });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc    Create a bug
// @route   POST /api/bugs
exports.createBug = async (req, res, next) => {
  try {
    req.body.reportedBy = req.user.id;
    const bug = await Bug.create(req.body);
    res.status(201).json({ success: true, data: bug });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};

// @desc    Update a bug
// @route   PUT /api/bugs/:id
exports.updateBug = async (req, res, next) => {
  try {
    let bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({ success: false, msg: 'Bug not found' });
    }

    // Make sure user is the bug owner or an admin
    if (bug.reportedBy.toString() !== req.user.id && req.user.role !== 'Admin') {
      return res.status(401).json({ success: false, msg: 'Not authorized to update this bug'});
    }

    bug = await Bug.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: bug });
  } catch (err) {
    res.status(400).json({ success: false, msg: err.message });
  }
};