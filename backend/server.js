const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Data file path
const DATA_FILE = path.join(__dirname, 'data', 'menu.json');

// Helper functions
const readMenuData = () => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data:', error);
        return { items: [] };
    }
};

const writeMenuData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing data:', error);
        return false;
    }
};

// Health check
app.get('/api/health', (req, res) => {
    const data = readMenuData();
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        itemsCount: data.items.length,
        uptime: process.uptime()
    });
});

// GET all menu items
app.get('/api/menu', (req, res) => {
    const data = readMenuData();
    res.json(data);
});

// GET menu item by ID
app.get('/api/menu/:id', (req, res) => {
    const data = readMenuData();
    const item = data.items.find(item => item.id === parseInt(req.params.id));

    if (!item) {
        return res.status(404).json({
            error: 'Menu item not found',
            message: `Item with ID ${req.params.id} does not exist`
        });
    }

    res.json(item);
});

// GET items by category
app.get('/api/menu/category/:category', (req, res) => {
    const data = readMenuData();
    const filteredItems = data.items.filter(
        item => item.category.toLowerCase() === req.params.category.toLowerCase()
    );

    if (filteredItems.length === 0) {
        return res.status(404).json({
            error: 'Category not found',
            message: `No items found in category: ${req.params.category}`
        });
    }

    res.json({
        category: req.params.category,
        count: filteredItems.length,
        items: filteredItems
    });
});

// POST - Add new menu item
app.post('/api/menu', (req, res) => {
    const { name, description, price, category, vegetarian, spicy } = req.body;

    // Validation
    if (!name || !price) {
        return res.status(400).json({
            error: 'Validation Error',
            message: 'Name and price are required fields'
        });
    }

    if (isNaN(price) || price < 0) {
        return res.status(400).json({
            error: 'Validation Error',
            message: 'Price must be a positive number'
        });
    }

    const data = readMenuData();

    // Generate new ID
    const maxId = data.items.reduce((max, item) => Math.max(max, item.id), 0);

    const newItem = {
        id: maxId + 1,
        name: name.trim(),
        description: description ? description.trim() : '',
        price: parseFloat(price),
        category: category || 'Main Course',
        vegetarian: vegetarian !== undefined ? vegetarian : false,
        spicy: spicy !== undefined ? spicy : false
    };

    data.items.push(newItem);
    writeMenuData(data);

    res.status(201).json({
        message: 'Menu item added successfully',
        item: newItem
    });
});

// PUT - Update menu item
app.put('/api/menu/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { name, description, price, category, vegetarian, spicy } = req.body;

    const data = readMenuData();
    const itemIndex = data.items.findIndex(item => item.id === id);

    if (itemIndex === -1) {
        return res.status(404).json({
            error: 'Not Found',
            message: `Item with ID ${id} does not exist`
        });
    }

    // Update item (only provided fields)
    const updatedItem = { ...data.items[itemIndex] };

    if (name !== undefined) updatedItem.name = name.trim();
    if (description !== undefined) updatedItem.description = description.trim();
    if (price !== undefined) {
        if (isNaN(price) || price < 0) {
            return res.status(400).json({
                error: 'Validation Error',
                message: 'Price must be a positive number'
            });
        }
        updatedItem.price = parseFloat(price);
    }
    if (category !== undefined) updatedItem.category = category;
    if (vegetarian !== undefined) updatedItem.vegetarian = vegetarian;
    if (spicy !== undefined) updatedItem.spicy = spicy;

    data.items[itemIndex] = updatedItem;
    writeMenuData(data);

    res.json({
        message: 'Menu item updated successfully',
        item: updatedItem
    });
});

// DELETE - Remove menu item
app.delete('/api/menu/:id', (req, res) => {
    const id = parseInt(req.params.id);

    const data = readMenuData();
    const itemIndex = data.items.findIndex(item => item.id === id);

    if (itemIndex === -1) {
        return res.status(404).json({
            error: 'Not Found',
            message: `Item with ID ${id} does not exist`
        });
    }

    const deletedItem = data.items.splice(itemIndex, 1)[0];
    writeMenuData(data);

    res.json({
        message: 'Menu item deleted successfully',
        deletedItem: deletedItem
    });
});

// GET - Search items by name
app.get('/api/menu/search/:query', (req, res) => {
    const query = req.params.query.toLowerCase();
    const data = readMenuData();

    const results = data.items.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
    );

    res.json({
        query: req.params.query,
        count: results.length,
        items: results
    });
});

// GET - Get all categories
app.get('/api/categories', (req, res) => {
    const data = readMenuData();
    const categories = [...new Set(data.items.map(item => item.category))];

    res.json({
        count: categories.length,
        categories: categories.sort()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: 'Something went wrong on the server'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.originalUrl} not found`
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📋 Menu: http://localhost:${PORT}/api/menu`);
});