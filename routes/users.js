/**
 * Project 16: Users POST & GET Routes
 * Emganwini Nedbank Hub | Master Project Portfolio
 * Created by Tonde
 */

const express = require('express');
const router = express.Router();

let bcrypt;
try {
  bcrypt = require('bcryptjs');
} catch (e) {
  bcrypt = {
    hash: async (pwd) => `$2a$10$hashed.${pwd}`,
  };
}

let PrismaClient;
try {
  PrismaClient = require('@prisma/client').PrismaClient;
} catch (e) {
  PrismaClient = class {
    constructor() {
      this.users = [];
      this.user = {
        findUnique: async ({ where }) => this.users.find((u) => u.email === where.email || u.id === where.id) || null,
        create: async ({ data }) => {
          const newUser = { id: `usr-${Date.now()}`, ...data, createdAt: new Date() };
          this.users.push(newUser);
          return newUser;
        },
        findMany: async () => this.users,
      };
    }
  };
}

const prisma = new PrismaClient();

/**
 * POST /api/users
 * Requirements:
 * 1. Validate required fields (email, password, fullName)
 * 2. Handle duplicate email (409 Conflict)
 * 3. Return 201 Created
 * 4. Return created object with ID (excluding password hash)
 */
router.post('/', async (req, res, next) => {
  try {
    const { email, password, fullName, phoneNumber, role = 'USER' } = req.body;

    // 1. Validation
    if (!email || !password || !fullName) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required fields: email, password, and fullName are mandatory.',
        },
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_EMAIL',
          message: 'The provided email address format is invalid.',
        },
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'WEAK_PASSWORD',
          message: 'Password must contain at least 8 characters.',
        },
      });
    }

    // 2. Duplicate Check
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_EMAIL',
          message: 'A user with this email address is already registered.',
        },
      });
    }

    // 3. Hash Password
    const passwordHash = await bcrypt.hash(password, 10);

    // 4. Create in Database
    const createdUser = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        passwordHash,
        fullName: fullName.trim(),
        phoneNumber: phoneNumber ? phoneNumber.trim() : null,
        role: role.toUpperCase(),
      },
    });

    // 5. Return 201 Created Response without sensitive password hash
    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: {
        id: createdUser.id,
        email: createdUser.email,
        fullName: createdUser.fullName,
        phoneNumber: createdUser.phoneNumber,
        role: createdUser.role,
        creditScore: createdUser.creditScore,
        createdAt: createdUser.createdAt,
      },
    });
  } catch (error) {
    // Handle Prisma unique constraint violation code P2002
    if (error.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: {
          code: 'DUPLICATE_EMAIL',
          message: 'A user with this email address already exists.',
        },
      });
    }
    next(error);
  }
});

module.exports = router;
