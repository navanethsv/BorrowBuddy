const express = require('express');
const Item = require('../models/Item');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Gets all items, with optional search text and category filter
router.get('/', async function (req, res) {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim() !== '') {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const items = await Item.find(filter)
      .populate('owner', 'name neighbourhood')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Could not load items.' });
  }
});

// Gets full details for a single item by its ID
router.get('/:id', async function (req, res) {
  try {
    const item = await Item.findById(req.params.id).populate(
      'owner',
      'name neighbourhood email'
    );

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    res.json(item);
  } catch (error) {
    res.status(400).json({ message: 'Invalid item ID.' });
  }
});

// Adds a new item for the logged-in neighbour
router.post('/', authMiddleware, async function (req, res) {
  try {
    const { title, description, category, imageUrl } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required.' });
    }

    const item = await Item.create({
      title,
      description,
      category,
      imageUrl: imageUrl || '',
      owner: req.userId,
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Could not add item. Check your inputs.' });
  }
});

// Updates an existing item if the logged-in user is the owner
router.put('/:id', authMiddleware, async function (req, res) {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only edit your own items.' });
    }

    const { title, description, category, imageUrl, isAvailable } = req.body;

    if (title !== undefined) item.title = title;
    if (description !== undefined) item.description = description;
    if (category !== undefined) item.category = category;
    if (imageUrl !== undefined) item.imageUrl = imageUrl;
    if (isAvailable !== undefined) item.isAvailable = isAvailable;

    const updatedItem = await item.save();
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ message: 'Could not update item.' });
  }
});

// Deletes an item if the logged-in user is the owner
router.delete('/:id', authMiddleware, async function (req, res) {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found.' });
    }

    if (item.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own items.' });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted.' });
  } catch (error) {
    res.status(400).json({ message: 'Could not delete item.' });
  }
});

module.exports = router;
