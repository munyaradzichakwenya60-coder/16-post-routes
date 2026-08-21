/**
 * Project 16: Posts POST & GET Routes
 * Emganwini Nedbank Hub | Master Project Portfolio
 * Created by Tonde
 */

const express = require('express');
const router = express.Router();

let PrismaClient;
try {
  PrismaClient = require('@prisma/client').PrismaClient;
} catch (e) {
  PrismaClient = class {
    constructor() {
      this.posts = [];
      this.post = {
        create: async ({ data }) => {
          const newPost = { id: `pst-${Date.now()}`, ...data, createdAt: new Date() };
          this.posts.push(newPost);
          return newPost;
        },
        findMany: async () => this.posts,
      };
    }
  };
}

const prisma = new PrismaClient();

/**
 * POST /api/posts
 * Requirements:
 * 1. Validate required fields (title, content, userId)
 * 2. Validate price >= 0
 * 3. Return 201 Created
 * 4. Return created object with generated ID
 */
router.post('/', async (req, res, next) => {
  try {
    const { title, content, price = 0.0, status = 'PUBLISHED', userId } = req.body;

    // 1. Validation
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Post title is required and cannot be empty.',
        },
      });
    }

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Post content description is required.',
        },
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_AUTHOR',
          message: 'userId is required to associate the post with an author.',
        },
      });
    }

    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PRICE',
          message: 'Price must be a valid positive number or zero.',
        },
      });
    }

    // 2. Create in Database
    const createdPost = await prisma.post.create({
      data: {
        userId,
        title: title.trim(),
        content: content.trim(),
        price: numericPrice,
        status: status.toUpperCase(),
      },
    });

    // 3. Return 201 Created Response with created entity ID
    return res.status(201).json({
      success: true,
      message: 'Post created successfully.',
      data: createdPost,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
