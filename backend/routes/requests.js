const express = require('express');
const Item = require('../models/Item');
const Request = require('../models/Request');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Creates a new borrow request for an item
router.post('/', authMiddleware, async function (req, res) {
  try {
    const { itemId, fromDate, toDate } = req.body;

    if (!itemId || !fromDate || !toDate) {
      return res.status(400).json({ message: 'Item, from date, and to date are required.' });
    }

    if (new Date(fromDate) > new Date(toDate)) {
      return res.status(400).json({ message: 'Return date must be after start date.' });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    if (item.owner.toString() === req.userId) {
      return res.status(400).json({ message: 'You cannot borrow your own item.' });
    }

    if (!item.isAvailable) {
      return res.status(400).json({ message: 'This item is currently not available.' });
    }

    const borrowRequest = await Request.create({
      item: item._id,
      borrower: req.userId,
      owner: item.owner,
      fromDate,
      toDate,
      status: 'pending',
    });

    res.status(201).json(borrowRequest);
  } catch (error) {
    res.status(400).json({ message: 'Could not create borrow request.' });
  }
});

// Gets all borrow requests made by the logged-in user
router.get('/mine', authMiddleware, async function (req, res) {
  try {
    const requests = await Request.find({ borrower: req.userId })
      .populate('item', 'title category imageUrl isAvailable')
      .populate('owner', 'name neighbourhood')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Could not load your requests.' });
  }
});

// Gets all borrow requests received for items owned by the logged-in user
router.get('/received', authMiddleware, async function (req, res) {
  try {
    const requests = await Request.find({ owner: req.userId })
      .populate('item', 'title category imageUrl isAvailable')
      .populate('borrower', 'name neighbourhood email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Could not load received requests.' });
  }
});

// Updates request status (approved, rejected, or returned) by the item owner
router.put('/:id', authMiddleware, async function (req, res) {
  try {
    const { status } = req.body;
    const allowedStatuses = ['approved', 'rejected', 'returned'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const borrowRequest = await Request.findById(req.params.id);
    if (!borrowRequest) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    if (borrowRequest.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Only the item owner can update this request.' });
    }

    const item = await Item.findById(borrowRequest.item);
    if (!item) {
      return res.status(404).json({ message: 'Related item not found.' });
    }

    if (status === 'approved') {
      if (borrowRequest.status !== 'pending') {
        return res.status(400).json({ message: 'Only pending requests can be approved.' });
      }
      if (!item.isAvailable) {
        return res.status(400).json({ message: 'This item is already borrowed.' });
      }
      item.isAvailable = false;
      await item.save();
    } else if (status === 'rejected') {
      if (borrowRequest.status !== 'pending') {
        return res.status(400).json({ message: 'Only pending requests can be rejected.' });
      }
    } else if (status === 'returned') {
      if (borrowRequest.status !== 'approved') {
        return res.status(400).json({ message: 'Only approved requests can be marked returned.' });
      }
      item.isAvailable = true;
      await item.save();
    }

    borrowRequest.status = status;
    const updatedRequest = await borrowRequest.save();

    res.json(updatedRequest);
  } catch (error) {
    res.status(400).json({ message: 'Could not update request status.' });
  }
});

module.exports = router;
