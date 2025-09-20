// index.js
const express = require('express');
const { resolve } = require('path');
const mongoose = require('mongoose');
const { Product, Review } = require('./schema'); // import models

const app = express();
const port = 3010;

/* ------------ Middleware ------------ */
app.use(express.static('static'));
app.use(express.json()); // to parse JSON request bodies

/* ------------ MongoDB Connection ------------ */
mongoose.connect('mongodb://127.0.0.1:27017/productReviewDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('Mongo connection error:', err));

/* ------------ Static Page ------------ */
app.get('/', (req, res) => {
  res.sendFile(resolve(__dirname, 'pages/index.html'));
});

/* ------------ Sample API Routes ------------ */

// Create a new product
app.post('/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message, details: err.errors });
  }
});

// List all products with their reviews populated
app.get('/products', async (req, res) => {
  const products = await Product.find().populate('reviews');
  res.json(products);
});

// Add a review to a product (expects JSON with reviewerName, rating, comment)
app.post('/products/:id/reviews', async (req, res) => {
  try {
    const review = await Review.create({
      ...req.body,
      product: req.params.id
    });
    await Product.findByIdAndUpdate(req.params.id, { $push: { reviews: review._id } });
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ error: err.message, details: err.errors });
  }
});

/* ------------ Start Server ------------ */
app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});