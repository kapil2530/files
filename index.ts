// services/product-service/src/index.ts
// ─────────────────────────────────────────────────────────────
// PRODUCT SERVICE — manages the product catalog and inventory
// Uses MongoDB (flexible for product data with varying attributes)
// ─────────────────────────────────────────────────────────────

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(helmet());
app.use(cors());
app.use(express.json());

// ── Mongoose Schema ─────────────────────────────────────────
// Beginner note: A schema defines the shape of documents in MongoDB
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, index: true }, // index speeds up filtering by category
    images: [String],
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    tags: [String],
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

// Text index for search — lets us do full-text search on name and description
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model('Product', productSchema);

// ── Connect to MongoDB ──────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URL!)
  .then(() => console.log('Product service connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// ── Routes ──────────────────────────────────────────────────

// GET / — list all products with optional filtering and pagination
app.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Build the query filter
    const filter: any = { isActive: true };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search as string };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOptions: any = { [sortBy as string]: sortOrder === 'asc' ? 1 : -1 };

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOptions).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /:id — get a single product by ID
app.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// POST / — create a new product (admin only, enforced by gateway)
app.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PATCH /:id — update a product
app.patch('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// DELETE /:id — soft delete (set isActive to false, don't actually delete)
app.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deactivated', product });
  } catch {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// GET /categories/list — get all unique categories
app.get('/categories/list', async (_, res) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    res.json(categories);
  } catch {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'product-service' }));

app.listen(PORT, () => console.log(`Product service running on port ${PORT}`));
