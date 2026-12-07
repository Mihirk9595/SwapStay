import 'dotenv/config'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import listingRoutes from './routes/listingRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import Listing from './models/Listing.js'
import { seedListings } from './data/seedData.js'

const app = express()
const port = Number(process.env.PORT) || 5000
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json({ limit: '2mb' }))

app.use('/api/listings', listingRoutes)
app.use('/api/contact', contactRoutes)

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true },
)

const User = mongoose.model('User', userSchema)

async function seedAdminAccount() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    console.warn('Admin account is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.')
    return
  }

  if (!emailPattern.test(email) || email.length > 254 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD is invalid.')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await User.findOneAndUpdate(
    { email },
    { $set: { email, passwordHash, role: 'admin' } },
    { upsert: true, runValidators: true },
  )
  console.log(`Admin account is ready for ${email}`)
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.post('/api/auth/signup', async (request, response) => {
  const email =
    typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body.password === 'string' ? request.body.password : ''

  if (!emailPattern.test(email) || email.length > 254) {
    return response.status(400).json({ message: 'Enter a valid email address.' })
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return response
      .status(400)
      .json({ message: 'Password must be at least 8 characters and no more than 72 bytes.' })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12)
    await User.create({ email, passwordHash })
    return response.status(201).json({ message: 'Account created.' })
  } catch (error) {
    if (error && error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' })
    }

    console.error('Sign-up failed:', error)
    return response.status(500).json({ message: 'Unable to create account right now.' })
  }
})

app.post('/api/auth/login', async (request, response) => {
  const email =
    typeof request.body.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body.password === 'string' ? request.body.password : ''

  if (!emailPattern.test(email) || !password) {
    return response.status(400).json({ message: 'Enter a valid email and password.' })
  }

  try {
    const user = await User.findOne({ email }).select('+passwordHash')
    const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash))

    if (!passwordMatches) {
      return response.status(401).json({ message: 'Email or password is incorrect.' })
    }

    return response.json({
      message: 'Login successful.',
      id: String(user._id),
      name: user.email.split('@')[0],
      email: user.email,
      role: user.role,
    })
  } catch (error) {
    console.error('Login failed:', error)
    return response.status(500).json({ message: 'Unable to log in right now.' })
  }
})

async function seedListingsIfEmpty() {
  const count = await Listing.countDocuments()
  if (count === 0) {
    await Listing.insertMany(seedListings)
    console.log(`Auto-seeded ${seedListings.length} initial listings into MongoDB.`)
  }
}

if (!mongoUri) {
  console.error('Missing MONGODB_URI. Copy .env.example to .env and set your MongoDB connection string.')
  process.exitCode = 1
} else {
  mongoose
    .connect(mongoUri)
    .then(async () => {
      await seedAdminAccount()
      await seedListingsIfEmpty()
      app.listen(port, () => {
        console.log(`SwapStay API is listening at http://localhost:${port}`)
      })
    })
    .catch((error) => {
      console.error('Could not start the API:', error.message)
      process.exitCode = 1
    })
}
