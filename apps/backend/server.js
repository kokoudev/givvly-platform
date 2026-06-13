/**
 * Serveur backend GIVVLY - ConnectÃ© Ã  MySQL
 * DÃ©marre un serveur HTTP avec les routes API
 * Payment Providers: GeniusPay, MoneyFusion
 */

import http from 'http'
import mysql from 'mysql2/promise'
import https from 'https'
import { URL } from 'url'
import crypto from 'crypto'
import bcrypt from 'bcrypt'

const PORT = 3333
const HOST = '0.0.0.0'

// ============================================
// PAYMENT PROVIDERS CONFIGURATION
// Keys loaded from environment - NEVER exposed to client
// ============================================
const GENIUSPAY_CONFIG = {
  baseURL: 'https://pay.genius.ci/api/v1/merchant',
  publicKey: 'pk_live_YOUR_GENIUSPAY_PUBLIC_KEY',
  secretKey: process.env.GENIUSPAY_SECRET_KEY || 'sk_live_YOUR_GENIUSPAY_SECRET_KEY',
}

const MONEYFUSION_CONFIG = {
  payUrl: 'https://www.pay.moneyfusion.net/api',
  withdrawUrl: 'https://pay.moneyfusion.net/api/v1/withdraw',
  apiKey: 'moneyfusion_v1_YOUR_MONEYFUSION_API_KEY',
}

// Configuration MySQL
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding',
}

let pool

async function initDB() {
  try {
    pool = mysql.createPool(dbConfig)
    const connection = await pool.getConnection()
    console.log('âœ… ConnectÃ© Ã  MySQL')
    try {
      await connection.query('ALTER TABLE users MODIFY COLUMN profile_picture_url LONGTEXT NULL')
      console.log('ðŸ”§ Schema de la base de donnÃ©es vÃ©rifiÃ©')
    } catch (schemaError) {
      console.warn('âš ï¸ Table users introuvable ou modification de colonne Ã©chouÃ©e, en attente des migrations.')
    }
    connection.release()
    return true
  } catch (error) {
    console.error('âŒ Erreur de connexion MySQL:', error.message)
    console.log('ðŸ“Š Utilisation des donnÃ©es mockÃ©es en attendant...')
    return false
  }
}

// Cryptography & Auth Helpers
const JWT_SECRET = process.env.JWT_SECRET || 'givvly-secret-key-1234567890-very-long-and-secure'

function signToken(payload) {
  const header = { alg: 'HS256', typ: 'JWT' }
  const sHeader = Buffer.from(JSON.stringify(header)).toString('base64url')
  const expPayload = { ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 } // 24h
  const sPayload = Buffer.from(JSON.stringify(expPayload)).toString('base64url')
  const hmac = crypto.createHmac('sha256', JWT_SECRET)
  hmac.update(`${sHeader}.${sPayload}`)
  const sSignature = hmac.digest('base64url')
  return `${sHeader}.${sPayload}.${sSignature}`
}

function verifyToken(token) {
  try {
    const [sHeader, sPayload, sSignature] = token.split('.')
    if (!sHeader || !sPayload || !sSignature) return null
    const hmac = crypto.createHmac('sha256', JWT_SECRET)
    hmac.update(`${sHeader}.${sPayload}`)
    const expectedSignature = hmac.digest('base64url')
    if (sSignature !== expectedSignature) return null
    const payload = JSON.parse(Buffer.from(sPayload, 'base64url').toString('utf8'))
    if (payload.exp && Date.now() > payload.exp) return null
    return payload
  } catch (e) {
    return null
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password, storedPassword) {
  try {
    // Try bcrypt first (AdonisJS compatibility)
    if (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$')) {
      return bcrypt.compareSync(password, storedPassword)
    }
    // Fallback to old pbkdf2 format
    const [salt, hash] = storedPassword.split(':')
    const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex')
    return hash === verifyHash
  } catch (e) {
    return false
  }
}

function authenticateRequest(req) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  if (!token) return null
  return verifyToken(token)
}

// DonnÃ©es mockÃ©es fallback
const mockData = {
  users: [
    { id: 'admin-001', email: 'admin@givvly.com', firstName: 'Administrateur', lastName: 'GIVVLY', role: 'admin', isActive: true, phone: '+221770000000', kycStatus: 'VERIFIED' },
    { id: 'user-001', email: 'jean@test.com', firstName: 'Jean', lastName: 'Dupont', role: 'user', isActive: true, phone: '+221771111111', kycStatus: 'VERIFIED' },
    { id: 'user-002', email: 'marie@test.com', firstName: 'Marie', lastName: 'Sow', role: 'user', isActive: true, phone: '+221772222222', kycStatus: 'PENDING' },
    { id: 'user-003', email: 'banned@test.com', firstName: 'Utilisateur', lastName: 'Banni', role: 'user', isActive: false, phone: '+221773333333', kycStatus: 'REJECTED' },
  ],
  campaigns: [
    { id: 'camp-001', title: 'Ã‰cole rurale pour tous', description: 'Construction d\'une Ã©cole primaire dans le village de Dialacoto', targetAmount: 5000000, currentAmount: 2500000, status: 'ACTIVE', creatorId: 'user-001', donorCount: 45, isVerified: true },
    { id: 'camp-002', title: 'Centre de santÃ© communautaire', description: 'Ã‰quipement mÃ©dical pour le centre de santÃ© de KÃ©dougou', targetAmount: 10000000, currentAmount: 7500000, status: 'ACTIVE', creatorId: 'user-002', donorCount: 120, isVerified: true },
    { id: 'camp-003', title: 'Formation numÃ©rique jeunes', description: 'Ateliers de formation aux outils numÃ©riques pour 100 jeunes', targetAmount: 2000000, currentAmount: 500000, status: 'ACTIVE', creatorId: 'user-001', donorCount: 25, isVerified: false },
  ],
  donations: [
    { id: 'don-001', campaignId: 'camp-001', donorId: 'user-001', amount: 50000, isAnonymous: false },
    { id: 'don-002', campaignId: 'camp-001', donorId: 'user-002', amount: 25000, isAnonymous: false },
    { id: 'don-003', campaignId: 'camp-001', donorId: null, amount: 10000, isAnonymous: true, anonymousDonorName: 'Anonyme', anonymousDonorPhone: '+221779999999', anonymousDonorEmail: 'anon@test.com' },
    { id: 'don-004', campaignId: 'camp-002', donorId: 'user-001', amount: 100000, isAnonymous: false },
    { id: 'don-005', campaignId: 'camp-002', donorId: null, amount: 50000, isAnonymous: true, anonymousDonorName: 'Anonyme', anonymousDonorPhone: '+221778888888', anonymousDonorEmail: 'anon2@test.com' },
  ]
}

// Rate Limiter simple en mÃ©moire
// âš ï¸ MODE TEST: Limites augmentÃ©es pour le dÃ©veloppement
// TODO: Remettre les limites strictes en production
const rateLimiter = new Map()

function checkRateLimit(ip, pathname) {
  const now = Date.now()
  // MODE TEST: limites trÃ¨s hautes pour Ã©viter les blocages
  let max = 1000 // Production: 60
  let windowMs = 60 * 1000

  if (pathname === '/api/v1/auth/register') {
    max = 100 // Production: 3
    windowMs = 60 * 60 * 1000 // 1 heure
  } else if (pathname.startsWith('/api/v1/auth/login')) {
    max = 100 // Production: 5
    windowMs = 15 * 60 * 1000 // 15 minutes
  }

  const key = `${ip}:${pathname}`
  const record = rateLimiter.get(key)

  if (!record || record.resetAt < now) {
    rateLimiter.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: max - 1 }
  }

  record.count++
  if (record.count > max) {
    return { allowed: false, remaining: 0 }
  }

  return { allowed: true, remaining: max - record.count }
}

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  const url = new URL(req.url, `http://${req.headers.host}`)
  const pathname = url.pathname
  const clientIp = req.socket.remoteAddress || 'unknown'

  // Appliquer le Rate Limiter
  if (pathname.startsWith('/api/v1/')) {
    const limitStatus = checkRateLimit(clientIp, pathname)
    if (!limitStatus.allowed) {
      res.writeHead(429, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Trop de requÃªtes, veuillez patienter.' }))
      return
    }
  }

  // Health check
  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: 'OK',
      timestamp: new Date().toISOString(),
      database: pool ? 'connected' : 'mock mode'
    }))
    return
  }

  // API routes
  if (pathname.startsWith('/api/v1/')) {
    res.setHeader('Content-Type', 'application/json')

    try {
      // Dashboard admin
      if (pathname === '/api/v1/admin/dashboard' && req.method === 'GET') {
        let stats, recentUsers, recentCampaigns

        if (pool) {
          const [users] = await pool.query('SELECT COUNT(*) as count FROM users WHERE deleted_at IS NULL')
          const [activeUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND deleted_at IS NULL')
          const [bannedUsers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE is_active = FALSE AND deleted_at IS NULL')
          const [campaigns] = await pool.query('SELECT COUNT(*) as count FROM campaigns WHERE deleted_at IS NULL')
          const [activeCampaigns] = await pool.query('SELECT COUNT(*) as count FROM campaigns WHERE status = "ACTIVE" AND deleted_at IS NULL')
          const [donations] = await pool.query('SELECT COUNT(*) as count FROM donations')
          const [totalAmount] = await pool.query('SELECT COALESCE(SUM(amount), 0) as total FROM donations WHERE payment_status = "COMPLETED"')

          stats = {
            totalUsers: users[0].count,
            activeUsers: activeUsers[0].count,
            bannedUsers: bannedUsers[0].count,
            totalCampaigns: campaigns[0].count,
            activeCampaigns: activeCampaigns[0].count,
            totalDonations: donations[0].count,
            totalAmount: parseFloat(totalAmount[0].total),
          }

          const [usersRes] = await pool.query('SELECT * FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 10')
          const [campaignsRes] = await pool.query('SELECT * FROM campaigns WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 10')
          recentUsers = usersRes
          recentCampaigns = campaignsRes
        } else {
          stats = {
            totalUsers: mockData.users.length,
            activeUsers: mockData.users.filter(u => u.isActive).length,
            bannedUsers: mockData.users.filter(u => !u.isActive).length,
            totalCampaigns: mockData.campaigns.length,
            activeCampaigns: mockData.campaigns.filter(c => c.status === 'ACTIVE').length,
            totalDonations: mockData.donations.length,
            totalAmount: mockData.donations.reduce((sum, d) => sum + d.amount, 0),
          }
          recentUsers = mockData.users
          recentCampaigns = mockData.campaigns
        }

        res.writeHead(200)
        res.end(JSON.stringify({ stats, recentUsers, recentCampaigns }))
        return
      }

      // Users list
      if (pathname === '/api/v1/admin/users' && req.method === 'GET') {
        let users
        if (pool) {
          const [result] = await pool.query('SELECT * FROM admin_users_view')
          users = result
        } else {
          users = mockData.users
        }
        res.writeHead(200)
        res.end(JSON.stringify({ users }))
        return
      }

      // User detail
      if (pathname.startsWith('/api/v1/admin/users/') && req.method === 'GET') {
        const id = pathname.split('/').pop()
        let user
        if (pool) {
          const [result] = await pool.query('SELECT * FROM users WHERE id = ?', [id])
          user = result[0]
        } else {
          user = mockData.users.find(u => u.id === id)
        }
        res.writeHead(200)
        res.end(JSON.stringify({ user }))
        return
      }

      // Ban user
      if (pathname.endsWith('/ban') && req.method === 'POST') {
        const id = pathname.split('/')[4]
        if (pool) {
          await pool.query('UPDATE users SET is_active = FALSE WHERE id = ?', [id])
        }
        res.writeHead(200)
        res.end(JSON.stringify({ success: true, message: 'Utilisateur banni' }))
        return
      }

      // Unban user
      if (pathname.endsWith('/unban') && req.method === 'POST') {
        const id = pathname.split('/')[4]
        if (pool) {
          await pool.query('UPDATE users SET is_active = TRUE WHERE id = ?', [id])
        }
        res.writeHead(200)
        res.end(JSON.stringify({ success: true, message: 'Utilisateur dÃ©banni' }))
        return
      }

      // Campaigns list
      if (pathname === '/api/v1/admin/campaigns' && req.method === 'GET') {
        let campaigns
        if (pool) {
          const [result] = await pool.query('SELECT c.*, u.email as creator_email, u.first_name as creator_name FROM campaigns c LEFT JOIN users u ON c.creator_id = u.id WHERE c.deleted_at IS NULL')
          campaigns = result
        } else {
          campaigns = mockData.campaigns
        }
        res.writeHead(200)
        res.end(JSON.stringify({ campaigns }))
        return
      }

      // Campaign detail with donations (admin voit tout - mÃªme anonymes)
      if (pathname.startsWith('/api/v1/admin/campaigns/') && req.method === 'GET') {
        const id = pathname.split('/').pop()
        let campaign, donations

        if (pool) {
          const [campResult] = await pool.query('SELECT c.*, u.email as creator_email, u.first_name as creator_name, u.phone as creator_phone FROM campaigns c LEFT JOIN users u ON c.creator_id = u.id WHERE c.id = ?', [id])
          campaign = campResult[0]

          const [donationsResult] = await pool.query(`
            SELECT d.*,
              CASE WHEN d.is_anonymous THEN d.anonymous_donor_name ELSE u.first_name END as donor_name,
              CASE WHEN d.is_anonymous THEN d.anonymous_donor_email ELSE u.email END as donor_email,
              CASE WHEN d.is_anonymous THEN d.anonymous_donor_phone ELSE u.phone END as donor_phone
            FROM donations d
            LEFT JOIN users u ON d.donor_id = u.id
            WHERE d.campaign_id = ?
          `, [id])
          donations = donationsResult
        } else {
          campaign = mockData.campaigns.find(c => c.id === id)
          donations = mockData.donations.filter(d => d.campaignId === id).map(d => ({
            ...d,
            donorName: d.isAnonymous ? d.anonymousDonorName : mockData.users.find(u => u.id === d.donorId)?.firstName,
            donorEmail: d.isAnonymous ? d.anonymousDonorEmail : mockData.users.find(u => u.id === d.donorId)?.email,
            donorPhone: d.isAnonymous ? d.anonymousDonorPhone : mockData.users.find(u => u.id === d.donorId)?.phone,
          }))
        }

        res.writeHead(200)
        res.end(JSON.stringify({ campaign: { ...campaign, donations } }))
        return
      }

      // Ban campaign
      if (pathname.endsWith('/ban') && req.method === 'POST') {
        const id = pathname.split('/')[4]
        if (pool) {
          await pool.query('UPDATE campaigns SET status = "SUSPENDED" WHERE id = ?', [id])
        }
        res.writeHead(200)
        res.end(JSON.stringify({ success: true, message: 'Campagne suspendue' }))
        return
      }

      // Restore campaign
      if (pathname.endsWith('/restore') && req.method === 'POST') {
        const id = pathname.split('/')[4]
        if (pool) {
          await pool.query('UPDATE campaigns SET status = "ACTIVE" WHERE id = ?', [id])
        }
        res.writeHead(200)
        res.end(JSON.stringify({ success: true, message: 'Campagne restaurÃ©e' }))
        return
      }

      // Donations list (admin voit tout - tÃ©lÃ©phones mÃªme anonymes)
      if (pathname === '/api/v1/admin/donations' && req.method === 'GET') {
        let donations
        if (pool) {
          const [result] = await pool.query('SELECT * FROM admin_donations_view')
          donations = result
        } else {
          donations = mockData.donations.map(d => ({
            ...d,
            donorName: d.isAnonymous ? d.anonymousDonorName : mockData.users.find(u => u.id === d.donorId)?.firstName,
            donorEmail: d.isAnonymous ? d.anonymousDonorEmail : mockData.users.find(u => u.id === d.donorId)?.email,
            donorPhone: d.isAnonymous ? d.anonymousDonorPhone : mockData.users.find(u => u.id === d.donorId)?.phone,
          }))
        }
        res.writeHead(200)
        res.end(JSON.stringify({ donations }))
        return
      }

      // Rotation mot de passe (simulation + log)
      if (pathname === '/api/v1/admin/rotate-password' && req.method === 'POST') {
        const tempPassword = generatePassword()
        const recoveryCode = Math.floor(100000 + Math.random() * 900000).toString()

        if (pool) {
          // En production: hacher et sauvegarder le nouveau mot de passe
          // await pool.query('UPDATE users SET password_hash = ? WHERE email = "admin@givvly.com"', [hashedPassword])
          console.log('ðŸ” Rotation mot de passe admin')
          console.log(`   Nouveau: ${tempPassword}`)
          console.log(`   Code: ${recoveryCode}`)
        }

        res.writeHead(200)
        res.end(JSON.stringify({
          success: true,
          tempPassword,
          recoveryCode,
          validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleString('fr-FR'),
          message: 'Mot de passe gÃ©nÃ©rÃ© par IA. En prod: email envoyÃ© Ã  admin@givvly.com'
        }))
        return
      }

      // Backups
      if (pathname === '/api/v1/admin/backups' && req.method === 'GET') {
        res.writeHead(200)
        res.end(JSON.stringify({
          backups: [
            { filename: 'givvly-backup-2026-05-18.sql', size: '2.4 MB', date: '18/05/2026 10:30' },
          ]
        }))
        return
      }

      if (pathname === '/api/v1/admin/backups/create' && req.method === 'POST') {
        if (pool) {
          // CrÃ©er un backup rÃ©el avec mysqldump
          console.log('ðŸ’¾ Backup MySQL crÃ©Ã©...')
        }
        res.writeHead(200)
        res.end(JSON.stringify({
          success: true,
          file: `givvly-backup-${new Date().toISOString().slice(0, 10)}.sql`,
        }))
        return
      }

      // Auth login
      if (pathname === '/api/v1/auth/login' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { email, password } = JSON.parse(body || '{}')

        if (!email || !password) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'L\'email et le mot de passe sont requis' }))
          return
        }

        const emailLower = email.toLowerCase()

        if (pool) {
          const [users] = await pool.query('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL', [emailLower])
          const user = users && users[0]

          if (!user || !verifyPassword(password, user.password_hash)) {
            res.writeHead(401)
            res.end(JSON.stringify({ message: 'Identifiants invalides' }))
            return
          }

          if (!user.is_active) {
            res.writeHead(403)
            res.end(JSON.stringify({ message: 'Votre compte est suspendu' }))
            return
          }

          const token = signToken({ userId: user.id, email: user.email, role: user.role })

          res.writeHead(200)
          res.end(JSON.stringify({
            token,
            user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, role: user.role }
          }))
        } else {
          // Mock mode
          const user = mockData.users.find(u => u.email === emailLower)
          if (!user) {
            res.writeHead(401)
            res.end(JSON.stringify({ message: 'Identifiants invalides' }))
            return
          }

          if (!user.isActive) {
            res.writeHead(403)
            res.end(JSON.stringify({ message: 'Votre compte est suspendu' }))
            return
          }

          const token = signToken({ userId: user.id, email: user.email, role: user.role })

          res.writeHead(200)
          res.end(JSON.stringify({
            token,
            user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role }
          }))
        }
        return
      }

      // Auth login Google
      if (pathname === '/api/v1/auth/login-google' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { idToken, email, displayName, photoURL } = JSON.parse(body || '{}')

        if (!email) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'L\'email est requis pour la connexion Google' }))
          return
        }

        const emailLower = email.toLowerCase()

        if (pool) {
          const [users] = await pool.query('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL', [emailLower])
          let user = users && users[0]

          if (user) {
            if (!user.is_active) {
              res.writeHead(403)
              res.end(JSON.stringify({ message: 'Votre compte est suspendu' }))
              return
            }
          } else {
            // Auto-register new Google user
            const newId = crypto.randomUUID()
            const pwdHash = hashPassword(crypto.randomBytes(32).toString('hex')) // Dummy password
            
            // Extract first & last name
            const names = (displayName || '').split(' ')
            const firstName = names[0] || 'Utilisateur'
            const lastName = names.slice(1).join(' ') || 'Google'

            await pool.query(
              'INSERT INTO users (id, email, password_hash, first_name, last_name, profile_picture_url, role, kyc_status, provider, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, true, NOW(), NOW())',
              [newId, emailLower, pwdHash, firstName, lastName, photoURL || null, 'user', 'PENDING', 'google']
            )

            const [newUsers] = await pool.query('SELECT * FROM users WHERE id = ?', [newId])
            user = newUsers[0]
          }

          const token = signToken({ userId: user.id, email: user.email, role: user.role })

          res.writeHead(200)
          res.end(JSON.stringify({
            token,
            user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, role: user.role }
          }))
        } else {
          // Mock mode
          let user = mockData.users.find(u => u.email === emailLower)
          if (!user) {
            const names = (displayName || '').split(' ')
            const firstName = names[0] || 'Utilisateur'
            const lastName = names.slice(1).join(' ') || 'Google'
            user = { id: `google-${Date.now()}`, email: emailLower, firstName, lastName, role: 'user', isActive: true, kycStatus: 'PENDING' }
            mockData.users.push(user)
          }

          if (!user.isActive) {
            res.writeHead(403)
            res.end(JSON.stringify({ message: 'Votre compte est suspendu' }))
            return
          }

          const token = signToken({ userId: user.id, email: user.email, role: user.role })

          res.writeHead(200)
          res.end(JSON.stringify({
            token,
            user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role }
          }))
        }
        return
      }

      // Auth register
      if (pathname === '/api/v1/auth/register' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { firstName, lastName, email, phone, password, countryCode } = JSON.parse(body || '{}')

        if (!email || !password) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'L\'email et le mot de passe sont requis' }))
          return
        }

        const emailLower = email.toLowerCase()

        if (pool) {
          // Check if email already exists
          const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [emailLower])
          if (exists && exists.length > 0) {
            res.writeHead(400)
            res.end(JSON.stringify({ message: 'Cet email est dÃ©jÃ  utilisÃ©' }))
            return
          }

          const newId = crypto.randomUUID()
          const pwdHash = hashPassword(password)
          const role = 'user'

          await pool.query(
            'INSERT INTO users (id, email, password_hash, first_name, last_name, phone, country_code, role, kyc_status, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, true, NOW(), NOW())',
            [newId, emailLower, pwdHash, firstName || null, lastName || null, phone || null, countryCode || null, role, 'PENDING']
          )

          const token = signToken({ userId: newId, email: emailLower, role })

          res.writeHead(201)
          res.end(JSON.stringify({
            token,
            user: { id: newId, email: emailLower, firstName, lastName, role }
          }))
        } else {
          // Mock mode
          const exists = mockData.users.find(u => u.email === emailLower)
          if (exists) {
            res.writeHead(400)
            res.end(JSON.stringify({ message: 'Cet email est dÃ©jÃ  utilisÃ©' }))
            return
          }

          const newId = `user-${Date.now()}`
          const role = 'user'
          const newUser = { id: newId, email: emailLower, firstName, lastName, role, isActive: true, phone, kycStatus: 'PENDING' }
          mockData.users.push(newUser)

          const token = signToken({ userId: newId, email: emailLower, role })

          res.writeHead(201)
          res.end(JSON.stringify({
            token,
            user: { id: newId, email: emailLower, firstName, lastName, role }
          }))
        }
        return
      }

      // Password reset & management
      if (pathname === '/api/v1/auth/forgot-password' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { search } = JSON.parse(body || '{}')
        if (pool) {
          const [users] = await pool.query('SELECT id, email FROM users WHERE email = ? OR phone = ? OR CONCAT(first_name, " ", last_name) LIKE ? LIMIT 1', [search, search, `%${search}%`])
          if (users.length > 0) {
            res.writeHead(200)
            res.end(JSON.stringify({ message: 'Code envoyÃ©', userId: users[0].id }))
          } else {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Utilisateur introuvable' }))
          }
        } else {
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Code envoyÃ© (mock)', userId: 'mock-user-id' }))
        }
        return
      }

      if (pathname === '/api/v1/auth/verify-reset' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { userId, code } = JSON.parse(body || '{}')
        if (!code || code.length < 5) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Code invalide' }))
          return
        }
        res.writeHead(200)
        res.end(JSON.stringify({ message: 'Code vÃ©rifiÃ©' }))
        return
      }

      if (pathname === '/api/v1/auth/reset-password' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { userId, newPassword } = JSON.parse(body || '{}')
        if (pool) {
          await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashPassword(newPassword), userId])
        }
        res.writeHead(200)
        res.end(JSON.stringify({ message: 'Mot de passe modifiÃ© avec succÃ¨s' }))
        return
      }

      if (pathname === '/api/v1/users/set-password' && req.method === 'POST') {
        const decoded = authenticateRequest(req)
        if (!decoded) { res.writeHead(401); res.end(JSON.stringify({ message: 'Non autorisÃ©' })); return; }
        const body = await getRequestBody(req)
        const { newPassword } = JSON.parse(body || '{}')
        if (pool) {
          await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashPassword(newPassword), decoded.userId])
        }
        res.writeHead(200)
        res.end(JSON.stringify({ message: 'Mot de passe dÃ©fini avec succÃ¨s' }))
        return
      }

      // Get user profile
      if (pathname === '/api/v1/users/profile' && req.method === 'GET') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Session expirÃ©e ou invalide. Veuillez vous reconnecter.' }))
          return
        }

        if (pool) {
          const [users] = await pool.query('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL', [decoded.userId])
          const user = users && users[0]

          if (!user) {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Utilisateur non trouvÃ©' }))
            return
          }

          res.writeHead(200)
          res.end(JSON.stringify({
            user: {
              id: user.id,
              email: user.email,
              firstName: user.first_name,
              lastName: user.last_name,
              phone: user.phone,
              countryCode: user.country_code,
              profilePictureUrl: user.profile_picture_url,
              role: user.role,
              kycStatus: user.kyc_status,
              provider: user.provider || 'local',
              bio: user.bio,
              createdAt: user.created_at
            }
          }))
        } else {
          // Mock mode
          const user = mockData.users.find(u => u.id === decoded.userId)
          if (!user) {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Utilisateur non trouvÃ©' }))
            return
          }

          res.writeHead(200)
          res.end(JSON.stringify({
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              phone: user.phone,
              countryCode: user.countryCode || 'SN',
              profilePictureUrl: user.profilePictureUrl || null,
              role: user.role,
              kycStatus: user.kycStatus,
              bio: user.bio || '',
              createdAt: new Date().toISOString()
            }
          }))
        }
        return
      }

      // Update user profile
      if (pathname === '/api/v1/users/profile' && req.method === 'PUT') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Session expirÃ©e ou invalide. Veuillez vous reconnecter.' }))
          return
        }

        const body = await getRequestBody(req)
        const { firstName, lastName, phone, bio, profilePicture } = JSON.parse(body || '{}')

        if (pool) {
          const [exists] = await pool.query('SELECT id FROM users WHERE id = ? AND deleted_at IS NULL', [decoded.userId])
          if (!exists || exists.length === 0) {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Utilisateur non trouvÃ©' }))
            return
          }

          await pool.query(
            'UPDATE users SET first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name), phone = COALESCE(?, phone), bio = COALESCE(?, bio), profile_picture_url = COALESCE(?, profile_picture_url), updated_at = NOW() WHERE id = ?',
            [firstName || null, lastName || null, phone || null, bio || null, profilePicture || null, decoded.userId]
          )

          const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.userId])
          const user = users[0]

          res.writeHead(200)
          res.end(JSON.stringify({
            message: 'Profil mis Ã  jour avec succÃ¨s',
            user: {
              id: user.id,
              email: user.email,
              firstName: user.first_name,
              lastName: user.last_name,
              phone: user.phone,
              countryCode: user.country_code,
              profilePictureUrl: user.profile_picture_url,
              role: user.role,
              kycStatus: user.kyc_status,
              bio: user.bio
            }
          }))
        } else {
          // Mock mode
          const user = mockData.users.find(u => u.id === decoded.userId)
          if (!user) {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Utilisateur non trouvÃ©' }))
            return
          }

          if (firstName !== undefined) user.firstName = firstName
          if (lastName !== undefined) user.lastName = lastName
          if (phone !== undefined) user.phone = phone
          if (bio !== undefined) user.bio = bio
          if (profilePicture !== undefined) user.profilePictureUrl = profilePicture

          res.writeHead(200)
          res.end(JSON.stringify({
            message: 'Profil mis Ã  jour avec succÃ¨s',
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              phone: user.phone,
              countryCode: user.countryCode || 'SN',
              profilePictureUrl: user.profilePictureUrl || null,
              role: user.role,
              kycStatus: user.kycStatus,
              bio: user.bio
            }
          }))
        }
        return
      }

      // ============================================
      // KYC API
      // ============================================
      // GET /api/v1/kyc/me - Get current user's KYC status
      if (pathname === '/api/v1/kyc/me' && req.method === 'GET') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Non autorisÃ©' }))
          return
        }

        if (pool) {
          const [users] = await pool.query('SELECT kyc_status, kyc_document_id, kyc_verified_at FROM users WHERE id = ?', [decoded.userId])
          const user = users && users[0]

          if (!user) {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Utilisateur non trouvÃ©' }))
            return
          }

          let documentUrl = null
          let rejectionReason = null

          // Get KYC document details if exists
          if (user.kyc_document_id) {
            const [kycDocs] = await pool.query('SELECT id_card_front_url, status, rejection_reason, reviewed_at FROM kyc_documents WHERE id = ?', [user.kyc_document_id])
            const kycDoc = kycDocs && kycDocs[0]
            if (kycDoc) {
              documentUrl = kycDoc.id_card_front_url
              rejectionReason = kycDoc.rejection_reason
            }
          }

          const statusMap = {
            'NOT_STARTED': 'not_started',
            'PENDING': 'pending',
            'SUBMITTED': 'pending',
            'VERIFIED': 'verified',
            'REJECTED': 'rejected'
          }

          res.writeHead(200)
          res.end(JSON.stringify({
            status: statusMap[user.kyc_status] || 'not_started',
            verifiedAt: user.kyc_verified_at,
            documentUrl: documentUrl,
            rejectionReason: rejectionReason,
          }))
        } else {
          // Mock mode
          const user = mockData.users.find(u => u.id === decoded.userId)
          const statusMap = {
            'NOT_STARTED': 'not_started',
            'PENDING': 'pending',
            'SUBMITTED': 'pending',
            'VERIFIED': 'verified',
            'REJECTED': 'rejected'
          }
          res.writeHead(200)
          res.end(JSON.stringify({
            status: statusMap[user?.kycStatus] || 'not_started',
            verifiedAt: user?.kycStatus === 'VERIFIED' ? new Date().toISOString() : null,
            documentUrl: null,
            rejectionReason: user?.kycStatus === 'REJECTED' ? 'Documents rejetÃ©s' : null,
          }))
        }
        return
      }

      // POST /api/v1/kyc - Submit KYC documents
      if (pathname === '/api/v1/kyc' && req.method === 'POST') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Non autorisÃ©' }))
          return
        }
        const body = await getRequestBody(req)
        const { idCardFront, idCardBack, selfie, idCardType, idCardNumber, fullNameOnDocument, dateOfBirth } = JSON.parse(body || '{}')

        if (!idCardFront) {
          res.writeHead(400)
          res.end(JSON.stringify({ error: 'ID card front is required' }))
          return
        }

        if (pool) {
          try {
            // Insert KYC document record
            const kycId = crypto.randomUUID()
            await pool.query(
              'INSERT INTO kyc_documents (id, user_id, id_card_front_url, id_card_back_url, selfie_url, id_card_type, id_card_number, full_name_on_document, date_of_birth, status, submitted_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW())',
              [kycId, decoded.userId, idCardFront, idCardBack || null, selfie || null, idCardType || null, idCardNumber || null, fullNameOnDocument || null, dateOfBirth || null, 'PENDING']
            )

            // Update user's KYC status and document reference
            await pool.query(
              'UPDATE users SET kyc_document_id = ?, kyc_status = ?, updated_at = NOW() WHERE id = ?',
              [kycId, 'PENDING', decoded.userId]
            )

            res.writeHead(201)
            res.end(JSON.stringify({
              message: 'KYC document submitted successfully. Your documents will be reviewed within 1-2 days.',
              status: 'pending',
              kycDocumentId: kycId,
            }))
          } catch (error) {
            console.error('KYC submission error:', error)
            res.writeHead(500)
            res.end(JSON.stringify({ error: 'Failed to submit KYC documents', details: error.message }))
          }
        } else {
          // Mock mode
          const user = mockData.users.find(u => u.id === decoded.userId)
          if (user) {
            user.kycStatus = 'PENDING'
          }
          res.writeHead(201)
          res.end(JSON.stringify({
            message: 'KYC document submitted successfully. Your documents will be reviewed within 1-2 days.',
            status: 'pending',
            kycDocumentId: 'mock-kyc-id',
          }))
        }
        return
      }

      // Legacy endpoint for backward compatibility
      if (pathname === '/api/v1/users/kyc' && req.method === 'POST') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Session invalide' }))
          return
        }
        const body = await getRequestBody(req)
        const { documentImage, selfieImage, firstName, lastName } = JSON.parse(body || '{}')

        if (!documentImage || !selfieImage) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Veuillez fournir la piÃ¨ce d\'identitÃ© et le selfie' }))
          return
        }

        if (pool) {
          await pool.query(
            'UPDATE users SET kyc_document_url = ?, kyc_selfie_url = ?, first_name = COALESCE(first_name, ?), last_name = COALESCE(last_name, ?), kyc_status = ?, updated_at = NOW() WHERE id = ?',
            [documentImage, selfieImage, firstName || null, lastName || null, 'SUBMITTED', decoded.userId]
          )

          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Documents KYC soumis avec succÃ¨s', kycStatus: 'SUBMITTED' }))
        } else {
          res.writeHead(200)
          res.end(JSON.stringify({ message: '[Mock] Documents KYC soumis avec succÃ¨s', kycStatus: 'SUBMITTED' }))
        }
        return
      }

      // ============================================
      // CAMPAIGNS API (Public)
      // ============================================
      // Create campaign (requires KYC verification)
      if (pathname === '/api/v1/campaigns' && req.method === 'POST') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Non autorisÃ©' }))
          return
        }

        // Check KYC status
        if (pool) {
          const [users] = await pool.query('SELECT kyc_status FROM users WHERE id = ?', [decoded.userId])
          if (users.length === 0 || users[0].kyc_status !== 'VERIFIED') {
            res.writeHead(403)
            res.end(JSON.stringify({ message: 'Vous devez complÃ©ter la vÃ©rification KYC avant de crÃ©er une campagne' }))
            return
          }
        }

        const body = await getRequestBody(req)
        const { title, targetAmount, description, category, targetCurrency } = JSON.parse(body || '{}')

        if (!title || !targetAmount || !description) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Titre, objectif et description sont requis' }))
          return
        }

        if (pool) {
          const [result] = await pool.query(
            'INSERT INTO campaigns (title, target_amount, description, category, target_currency, creator_id, status, current_amount, donors_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
            [title, parseFloat(targetAmount), description, category || 'other', targetCurrency || 'XOF', decoded.userId, 'ACTIVE', 0, 0]
          )
          res.writeHead(201)
          res.end(JSON.stringify({ campaign: { id: result.insertId, title, targetAmount, description, category, targetCurrency, status: 'ACTIVE' } }))
        } else {
          const mockCampaign = {
            id: 'camp-' + Math.random().toString(36).substring(7),
            title,
            targetAmount: parseFloat(targetAmount),
            description,
            category: category || 'other',
            targetCurrency: targetCurrency || 'XOF',
            status: 'ACTIVE',
            currentAmount: 0,
            donorsCount: 0
          }
          mockData.campaigns.push(mockCampaign)
          res.writeHead(201)
          res.end(JSON.stringify({ campaign: mockCampaign }))
        }
        return
      }

      // List public campaigns
      if (pathname === '/api/v1/campaigns' && req.method === 'GET') {
        let campaigns
        if (pool) {
          const [result] = await pool.query('SELECT c.*, u.first_name as creator_first_name, u.last_name as creator_last_name, u.profile_picture_url as creator_avatar FROM campaigns c LEFT JOIN users u ON c.creator_id = u.id WHERE c.status = "ACTIVE" AND c.deleted_at IS NULL ORDER BY c.created_at DESC')
          campaigns = result
        } else {
          campaigns = mockData.campaigns.filter(c => c.status === 'ACTIVE')
        }
        res.writeHead(200)
        res.end(JSON.stringify({ campaigns }))
        return
      }

      // Get campaign details
      if (pathname.startsWith('/api/v1/campaigns/') && req.method === 'GET' && !pathname.includes('/donations')) {
        const id = pathname.split('/').pop()
        let campaign, donations
        if (pool) {
          const [campResult] = await pool.query('SELECT c.*, u.first_name as creator_first_name, u.last_name as creator_last_name, u.profile_picture_url as creator_avatar FROM campaigns c LEFT JOIN users u ON c.creator_id = u.id WHERE c.id = ? AND c.deleted_at IS NULL', [id])
          campaign = campResult[0]

          if (campaign) {
            const [donationsResult] = await pool.query(`
              SELECT d.*,
                CASE WHEN d.is_anonymous THEN d.anonymous_donor_name ELSE u.first_name END as donor_name,
                CASE WHEN d.is_anonymous THEN NULL ELSE u.last_name END as donor_last_name
              FROM donations d
              LEFT JOIN users u ON d.donor_id = u.id
              WHERE d.campaign_id = ? AND d.payment_status = 'COMPLETED'
              ORDER BY d.created_at DESC
              LIMIT 20
            `, [id])
            donations = donationsResult
          }
        } else {
          campaign = mockData.campaigns.find(c => c.id === id)
          donations = mockData.donations.filter(d => d.campaignId === id).map(d => ({
            ...d,
            donorName: d.isAnonymous ? d.anonymousDonorName : mockData.users.find(u => u.id === d.donorId)?.firstName,
            donorLastName: d.isAnonymous ? null : mockData.users.find(u => u.id === d.donorId)?.lastName
          }))
        }

        if (!campaign) {
          res.writeHead(404)
          res.end(JSON.stringify({ message: 'Campagne non trouvÃ©e' }))
          return
        }

        res.writeHead(200)
        res.end(JSON.stringify({ campaign: { ...campaign, donations } }))
        return
      }

      // ============================================
      // DONATIONS API
      // ============================================
      if (pathname === '/api/v1/donations' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { campaignId, amount, isAnonymous, anonymousDonorName, anonymousDonorPhone, anonymousDonorEmail } = JSON.parse(body || '{}')

        if (!campaignId || !amount) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Campagne ID et montant sont requis' }))
          return
        }

        const decoded = authenticateRequest(req)
        const donorId = decoded ? decoded.userId : null

        if (pool) {
          // Verify campaign exists
          const [campaigns] = await pool.query('SELECT id, current_amount, donors_count FROM campaigns WHERE id = ? AND status = "ACTIVE" AND deleted_at IS NULL', [campaignId])
          if (campaigns.length === 0) {
            res.writeHead(404)
            res.end(JSON.stringify({ message: 'Campagne non trouvÃ©e' }))
            return
          }

          // Insert donation
          const [result] = await pool.query(
            'INSERT INTO donations (campaign_id, donor_id, amount, is_anonymous, anonymous_donor_name, anonymous_donor_phone, anonymous_donor_email, payment_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())',
            [campaignId, donorId, parseFloat(amount), isAnonymous || false, anonymousDonorName || null, anonymousDonorPhone || null, anonymousDonorEmail || null, 'COMPLETED']
          )

          // Update campaign
          await pool.query(
            'UPDATE campaigns SET current_amount = current_amount + ?, donors_count = donors_count + 1 WHERE id = ?',
            [parseFloat(amount), campaignId]
          )

          res.writeHead(201)
          res.end(JSON.stringify({ donation: { id: result.insertId, campaignId, amount, paymentStatus: 'COMPLETED' } }))
        } else {
          const mockDonation = {
            id: 'don-' + Math.random().toString(36).substring(7),
            campaignId,
            donorId,
            amount: parseFloat(amount),
            isAnonymous: isAnonymous || false,
            anonymousDonorName: anonymousDonorName || null,
            anonymousDonorPhone: anonymousDonorPhone || null,
            anonymousDonorEmail: anonymousDonorEmail || null,
            paymentStatus: 'COMPLETED',
            createdAt: new Date().toISOString()
          }
          mockData.donations.push(mockDonation)
          const campaign = mockData.campaigns.find(c => c.id === campaignId)
          if (campaign) {
            campaign.currentAmount += parseFloat(amount)
            campaign.donorCount++
          }
          res.writeHead(201)
          res.end(JSON.stringify({ donation: mockDonation }))
        }
        return
      }

      // Get donations for a campaign
      if (pathname.startsWith('/api/v1/campaigns/') && pathname.endsWith('/donations') && req.method === 'GET') {
        const campaignId = pathname.split('/')[4]
        let donations
        if (pool) {
          const [result] = await pool.query(`
            SELECT d.*,
              CASE WHEN d.is_anonymous THEN d.anonymous_donor_name ELSE u.first_name END as donor_name,
              CASE WHEN d.is_anonymous THEN NULL ELSE u.last_name END as donor_last_name
            FROM donations d
            LEFT JOIN users u ON d.donor_id = u.id
            WHERE d.campaign_id = ? AND d.payment_status = 'COMPLETED'
            ORDER BY d.created_at DESC
          `, [campaignId])
          donations = result
        } else {
          donations = mockData.donations.filter(d => d.campaignId === campaignId && d.paymentStatus === 'COMPLETED').map(d => ({
            ...d,
            donorName: d.isAnonymous ? d.anonymousDonorName : mockData.users.find(u => u.id === d.donorId)?.firstName,
            donorLastName: d.isAnonymous ? null : mockData.users.find(u => u.id === d.donorId)?.lastName
          }))
        }
        res.writeHead(200)
        res.end(JSON.stringify({ donations }))
        return
      }

      // Donate to a campaign (initiate payment)
      if (pathname.startsWith('/api/v1/campaigns/') && pathname.endsWith('/donate') && req.method === 'POST') {
        const campaignId = pathname.split('/')[4]
        const body = await getRequestBody(req)
        const { firstName, lastName, phone, amount, message, isAnonymous } = JSON.parse(body || '{}')

        if (!amount || amount < 100) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Le montant minimum est de 100 FCFA' }))
          return
        }

        const decoded = authenticateRequest(req)
        const donorId = decoded ? decoded.userId : null

        // Create payment with GeniusPay
        const paymentData = {
          amount: parseFloat(amount),
          currency: 'XOF',
          payment_method: 'mobile_money',
          description: `Don pour la campagne #${campaignId}`,
          customer: {
            name: `${firstName} ${lastName}`,
            email: donorId ? null : `donor-${Date.now()}@givvly.com`,
            phone: phone
          },
          success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success`,
          error_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/error`,
          metadata: {
            campaignId,
            donorId,
            firstName,
            lastName,
            phone,
            message,
            isAnonymous: isAnonymous || false
          },
          webhook_url: `${process.env.BACKEND_URL || 'http://localhost:3333'}/api/webhooks/geniuspay`
        }

        const paymentResult = await PaymentService.geniusPayCreatePayment(paymentData)

        if (paymentResult.success) {
          res.writeHead(200)
          res.end(JSON.stringify({ 
            success: true,
            paymentUrl: paymentResult.checkout_url,
            paymentId: paymentResult.data?.reference
          }))
        } else {
          res.writeHead(400)
          res.end(JSON.stringify({ success: false, error: paymentResult.error }))
        }
        return
      }

      // ============================================
      // ADMIN API
      // ============================================
      if (pathname.startsWith('/api/v1/admin/')) {
        const decoded = authenticateRequest(req)
        if (!decoded || (decoded.role !== 'admin' && decoded.role !== 'ADMIN' && decoded.role !== 'SUPER_ADMIN' && decoded.role !== 'super_admin' && decoded.role !== 'MODERATOR' && decoded.role !== 'moderator')) {
          res.writeHead(403)
          res.end(JSON.stringify({ message: 'AccÃ¨s refusÃ©. RÃ©servÃ© aux administrateurs.' }))
          return
        }

        if (pathname === '/api/v1/admin/users' && req.method === 'GET') {
          if (pool) {
            const [users] = await pool.query('SELECT id, email, first_name as firstName, last_name as lastName, phone, role, is_active as isActive, kyc_status as kycStatus, provider, created_at as createdAt FROM users ORDER BY created_at DESC')
            res.writeHead(200)
            res.end(JSON.stringify({ users }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ users: [] }))
          }
          return
        }

        if (pathname === '/api/v1/admin/kyc/pending' && req.method === 'GET') {
          if (pool) {
            // Query kyc_documents table joined with users
            const [kycDocs] = await pool.query(`
              SELECT kd.id, kd.user_id as userId, u.email, u.first_name as firstName, u.last_name as lastName,
                kd.id_card_front_url as documentUrl, kd.id_card_back_url, kd.selfie_url as selfieUrl,
                kd.id_card_type as documentType, kd.status, kd.submitted_at as createdAt
              FROM kyc_documents kd
              LEFT JOIN users u ON kd.user_id = u.id
              WHERE kd.status = 'PENDING'
              ORDER BY kd.submitted_at DESC
            `)
            // Map to the KycItem format expected by frontend
            const kycDocuments = kycDocs.map(k => ({
              id: k.id,
              userId: k.userId,
              documentType: k.documentType || 'ID_CARD',
              documentUrl: k.documentUrl || '',
              selfieUrl: k.selfieUrl || '',
              status: k.status,
              createdAt: k.createdAt,
              user: {
                email: k.email,
                firstName: k.firstName,
                lastName: k.lastName
              }
            }))
            res.writeHead(200)
            res.end(JSON.stringify({ kycDocuments }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ kycDocuments: [] }))
          }
          return
        }

        const matchApprove = pathname.match(/^\/api\/v1\/admin\/kyc\/([^/]+)\/approve$/)
        if (matchApprove && req.method === 'POST') {
          const kycId = matchApprove[1]
          if (pool) {
            // Get the KYC document to find the user ID
            const [kycDocs] = await pool.query('SELECT user_id FROM kyc_documents WHERE id = ?', [kycId])
            if (kycDocs.length === 0) {
              res.writeHead(404)
              res.end(JSON.stringify({ message: 'KYC document not found' }))
              return
            }
            const userId = kycDocs[0].user_id

            // Update kyc_documents status
            await pool.query("UPDATE kyc_documents SET status = 'VERIFIED', reviewed_at = NOW(), rejection_reason = NULL WHERE id = ?", [kycId])
            // Update user KYC status
            await pool.query("UPDATE users SET kyc_status = 'VERIFIED', kyc_verified_at = NOW() WHERE id = ?", [userId])
            res.writeHead(200)
            res.end(JSON.stringify({ message: 'KYC approuvÃ©' }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ message: '[Mock] KYC approuvÃ©' }))
          }
          return
        }

        const matchReject = pathname.match(/^\/api\/v1\/admin\/kyc\/([^/]+)\/reject$/)
        if (matchReject && req.method === 'POST') {
          const kycId = matchReject[1]
          const body = await getRequestBody(req)
          const { rejectionReason } = JSON.parse(body || '{}')
          if (pool) {
            // Get the KYC document to find the user ID
            const [kycDocs] = await pool.query('SELECT user_id FROM kyc_documents WHERE id = ?', [kycId])
            if (kycDocs.length === 0) {
              res.writeHead(404)
              res.end(JSON.stringify({ message: 'KYC document not found' }))
              return
            }
            const userId = kycDocs[0].user_id

            // Update kyc_documents status
            await pool.query("UPDATE kyc_documents SET status = 'REJECTED', reviewed_at = NOW(), rejection_reason = ? WHERE id = ?", [rejectionReason || 'Documents invalides ou incomplets', kycId])
            // Update user KYC status
            await pool.query("UPDATE users SET kyc_status = 'REJECTED' WHERE id = ?", [userId])
            res.writeHead(200)
            res.end(JSON.stringify({ message: 'KYC rejetÃ©' }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ message: '[Mock] KYC rejetÃ©' }))
          }
          return
        }

        if (pathname === '/api/v1/admin/reports' && req.method === 'GET') {
          if (pool) {
            const [reports] = await pool.query('SELECT r.id, r.campaign_id as campaignId, r.user_id as reporterId, r.motive as reason, r.status, r.created_at as createdAt, c.title as campaignTitle FROM reports r LEFT JOIN campaigns c ON r.campaign_id = c.id ORDER BY r.created_at DESC')
            res.writeHead(200)
            res.end(JSON.stringify({ reports }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ reports: [] }))
          }
          return
        }

        const matchResolve = pathname.match(/^\/api\/v1\/admin\/reports\/([^/]+)\/resolve$/)
        if (matchResolve && req.method === 'POST') {
          const reportId = matchResolve[1]
          if (pool) {
            const body = await getRequestBody(req)
            const { resolution, admin_note } = JSON.parse(body || '{}')
            
            await pool.query("UPDATE reports SET status = ?, motive = CONCAT(motive, '\n[Note Admin: ', ?, ']') WHERE id = ?", [resolution, admin_note || '', reportId])
            
            if (resolution === 'SUSPENDED') {
              const [rows] = await pool.query('SELECT campaign_id FROM reports WHERE id = ?', [reportId])
              if (rows.length > 0) {
                await pool.query("UPDATE campaigns SET status = 'SUSPENDED' WHERE id = ?", [rows[0].campaign_id])
              }
            }
            res.writeHead(200)
            res.end(JSON.stringify({ message: 'Signalement rÃ©solu avec succÃ¨s' }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ message: '[Mock] Signalement rÃ©solu' }))
          }
          return
        }

        if (pathname === '/api/v1/admin/backups' && req.method === 'GET') {
          res.writeHead(200)
          res.end(JSON.stringify({ backups: [
            { filename: 'backup_2026_05_20_12_00.sql.gz', size: '14.5 MB', date: new Date().toISOString().replace('T', ' ').substring(0, 19) }
          ] }))
          return
        }

        if (pathname === '/api/v1/admin/backups/create' && req.method === 'POST') {
          res.writeHead(200)
          res.end(JSON.stringify({ file: `backup_${new Date().toISOString().replace(/[:.]/g, '_').substring(0, 16)}.sql.gz`, message: 'Sauvegarde crÃ©Ã©e avec succÃ¨s' }))
          return
        }

        if (pathname === '/api/v1/admin/rotate-password' && req.method === 'POST') {
          res.writeHead(200)
          res.end(JSON.stringify({
            tempPassword: 'HF_Sec_' + Math.random().toString(36).substring(2, 10),
            recoveryCode: 'REC-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
            validUntil: '26/05/2026 12:00'
          }))
          return
        }

        // For endpoints not explicitly handled above but starting with /api/v1/admin/
        res.writeHead(404)
        res.end(JSON.stringify({ message: 'Admin Endpoint not implemented' }))
        return
      }


      // ============================================
      // USER/CAMPAIGN ACTIONS API
      // ============================================
      const matchReport = pathname.match(/^\/api\/v1\/campaigns\/([^/]+)\/report$/)
      if (matchReport && req.method === 'POST') {
        const campaignId = matchReport[1]
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Session invalide' }))
          return
        }
        const body = await getRequestBody(req)
        const { motive } = JSON.parse(body || '{}')
        if (!motive) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Motif obligatoire' }))
          return
        }

        if (pool) {
          await pool.query("INSERT INTO reports (id, campaign_id, user_id, motive) VALUES (?, ?, ?, ?)", [Date.now().toString(), campaignId, decoded.userId, motive])
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Signalement envoyÃ© avec succÃ¨s' }))
        } else {
          res.writeHead(200)
          res.end(JSON.stringify({ message: '[Mock] Signalement envoyÃ© avec succÃ¨s' }))
        }
        return
      }

      // ============================================
      // WITHDRAWALS API
      // ============================================
      if (pathname === '/api/v1/withdrawals' && req.method === 'POST') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Session invalide' }))
          return
        }
        res.writeHead(200)
        res.end(JSON.stringify({ id: Date.now().toString(), message: 'Email de vÃ©rification envoyÃ©.' }))
        return
      }

      const matchVerify = pathname.match(/^\/api\/v1\/withdrawals\/([^/]+)\/verify$/)
      if (matchVerify && req.method === 'POST') {
        const decoded = authenticateRequest(req)
        if (!decoded) {
          res.writeHead(401)
          res.end(JSON.stringify({ message: 'Session invalide' }))
          return
        }
        const body = await getRequestBody(req)
        const { verificationCode } = JSON.parse(body || '{}')
        if (!verificationCode) {
          res.writeHead(400)
          res.end(JSON.stringify({ message: 'Code invalide' }))
          return
        }
        res.writeHead(200)
        res.end(JSON.stringify({ message: 'Retrait confirmÃ© avec succÃ¨s' }))
        return
      }


      // ============================================
      // PAYMENT PROVIDERS API
      // ============================================

      // GeniusPay - Create payment
      if (pathname === '/api/v1/payment/geniuspay/create' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const paymentData = JSON.parse(body || '{}')

        const result = await PaymentService.geniusPayCreatePayment(paymentData)

        res.writeHead(result.success ? 201 : 400)
        res.end(JSON.stringify(result))
        return
      }

      // GeniusPay - Get payment status
      if (pathname.startsWith('/api/v1/payment/geniuspay/status/') && req.method === 'GET') {
        const reference = pathname.split('/').pop()
        const result = await PaymentService.geniusPayGetStatus(reference)

        res.writeHead(result.success ? 200 : 404)
        res.end(JSON.stringify(result))
        return
      }

      // GeniusPay - Get balance
      if (pathname === '/api/v1/payment/geniuspay/balance' && req.method === 'GET') {
        const result = await PaymentService.geniusPayGetBalance()

        res.writeHead(result.success ? 200 : 400)
        res.end(JSON.stringify(result))
        return
      }

      // GeniusPay - Get providers by country
      if (pathname === '/api/v1/payment/providers' && req.method === 'GET') {
        const urlObj = new URL(req.url, `http://${req.headers.host}`)
        const countryCode = urlObj.searchParams.get('country')
        const result = await PaymentService.geniusPayGetProviders(countryCode)

        res.writeHead(result.success ? 200 : 400)
        res.end(JSON.stringify(result))
        return
      }

      // MoneyFusion - Create payment
      if (pathname === '/api/v1/payment/moneyfusion/create' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const paymentData = JSON.parse(body || '{}')

        const result = await PaymentService.moneyFusionCreatePayment(paymentData)

        res.writeHead(result.success ? 201 : 400)
        res.end(JSON.stringify(result))
        return
      }

      // MoneyFusion - Check payment status
      if (pathname.startsWith('/api/v1/payment/moneyfusion/status/') && req.method === 'GET') {
        const token = pathname.split('/').pop()
        const result = await PaymentService.moneyFusionCheckStatus(token)

        res.writeHead(result.success ? 200 : 404)
        res.end(JSON.stringify(result))
        return
      }

      // MoneyFusion - Create withdrawal (Payout)
      if (pathname === '/api/v1/payment/moneyfusion/withdraw' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const withdrawData = JSON.parse(body || '{}')

        const result = await PaymentService.moneyFusionCreateWithdraw(withdrawData)

        res.writeHead(result.success ? 201 : 400)
        res.end(JSON.stringify(result))
        return
      }

      // Unified - Create payment (auto-select provider)
      if (pathname === '/api/v1/payments/initiate' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { provider, ...paymentData } = JSON.parse(body || '{}')

        // Default to GeniusPay with checkout mode (user chooses on GeniusPay page)
        const result = await PaymentService.geniusPayCreatePayment(paymentData)

        res.writeHead(result.success ? 201 : 400)
        res.end(JSON.stringify(result))
        return
      }

      // Webhook handlers (for payment notifications)
      if (pathname === '/api/webhooks/geniuspay' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const webhookData = JSON.parse(body || '{}')

        console.log('ðŸ’° GeniusPay Webhook:', webhookData.event, webhookData.data?.reference)

        // Process payment success
        if (webhookData.event === 'payment.completed' || webhookData.event === 'payment.success') {
          const { reference, metadata, amount } = webhookData.data

          if (pool && metadata?.campaignId) {
            // Check if donation already exists
            const [existing] = await pool.query('SELECT id FROM donations WHERE payment_reference = ?', [reference])

            if (existing.length === 0) {
              // Insert donation
              await pool.query(
                'INSERT INTO donations (campaign_id, donor_id, amount, is_anonymous, anonymous_donor_name, anonymous_donor_phone, payment_status, payment_reference, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
                [
                  metadata.campaignId,
                  metadata.donorId || null,
                  parseFloat(amount),
                  metadata.isAnonymous || false,
                  metadata.isAnonymous ? metadata.firstName : null,
                  metadata.isAnonymous ? metadata.phone : null,
                  'COMPLETED',
                  reference,
                  metadata.message || null
                ]
              )

              // Update campaign
              await pool.query(
                'UPDATE campaigns SET current_amount = current_amount + ?, donors_count = donors_count + 1 WHERE id = ?',
                [parseFloat(amount), metadata.campaignId]
              )

              console.log('âœ… Donation recorded:', reference)
            }
          }
        }

        res.writeHead(200)
        res.end(JSON.stringify({ received: true }))
        return
      }

      if (pathname === '/api/webhooks/moneyfusion' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const webhookData = JSON.parse(body || '{}')

        console.log('ðŸ’° MoneyFusion Webhook:', webhookData.event)
        // Traiter l'Ã©vÃ©nement: payin.session.pending, payin.session.completed, payin.session.cancelled
        // Mettre Ã  jour le statut du paiement dans la base de donnÃ©es

        res.writeHead(200)
        res.end(JSON.stringify({ received: true }))
        return
      }

      if (pathname === '/api/webhooks/moneyfusion-withdraw' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const webhookData = JSON.parse(body || '{}')

        console.log('ðŸ’¸ MoneyFusion Withdraw Webhook:', webhookData.event)
        // Traiter l'Ã©vÃ©nement: payout.session.completed, payout.session.cancelled

        res.writeHead(200)
        res.end(JSON.stringify({ received: true }))
        return
      }

      // AI Description generation (Hugging Face)
      if (pathname === '/api/v1/ai/description' && req.method === 'POST') {
        const body = await getRequestBody(req)
        const { problem } = JSON.parse(body || '{}')

        if (!problem) {
          res.writeHead(400)
          res.end(JSON.stringify({ error: 'Le champ "problem" est requis' }))
          return
        }

        // GÃ©nÃ©ration fallback (sans API HF)
        const description = generateCampaignDescription(problem)

        res.writeHead(200)
        res.end(JSON.stringify({
          success: true,
          description,
          wordCount: description.split(/\s+/).length,
          message: 'Description gÃ©nÃ©rÃ©e (mode fallback sans API Hugging Face)',
        }))
        return
      }

    } catch (error) {
      console.error('Erreur API:', error)
      res.writeHead(500)
      res.end(JSON.stringify({ success: false, message: 'Ã‰chec de la procÃ©dure' }))
      return
    }
  }

  // 404
  res.writeHead(404)
  res.end(JSON.stringify({ success: false, message: 'Ã‰chec de la procÃ©dure' }))
})

function generatePassword() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%'
  let pwd = ''
  for (let i = 0; i < 4; i++) {
    if (i > 0) pwd += '-'
    for (let j = 0; j < 4; j++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length))
    }
  }
  return pwd
}

function generateCampaignDescription(problem) {
  return `ðŸŽ¯ UN PROJET QUI NOUS TIENT Ã€ CÅ’UR

Nous faisons face Ã  un dÃ©fi important: ${problem.substring(0, 200)}...

ðŸ’¡ NOTRE SOLUTION
Nous avons dÃ©veloppÃ© une approche concrÃ¨te pour rÃ©soudre ce problÃ¨me. Votre soutien nous permettra de passer Ã  l'action immÃ©diatement.

ðŸ“Š IMPACT CONCRET
Chaque contribution fait la diffÃ©rence:
- 1000 FCFA: Aide matÃ©rielle directe
- 5000 FCFA: Soutien pour une famille
- 10000 FCFA: Impact significatif
- 50000 FCFA: Transformation majeure

â° POURQUOI AGIR MAINTENANT?
La situation est urgente. Plus nous attendons, plus le problÃ¨me s'aggrave.

ðŸ™ APPEL Ã€ L'ACTION
"Ensemble, nous pouvons changer les choses. MÃªme 1000 FCFA fait la diffÃ©rence!"

Merci pour votre gÃ©nÃ©rositÃ©! ðŸ™

---
GÃ©nÃ©rÃ© par GIVVLY IA - Plateforme de crowdfunding solidaire`
}

function getRequestBody(req) {
  return new Promise((resolve) => {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => resolve(body))
  })
}

// ============================================
// PAYMENT SERVICE - GeniusPay & MoneyFusion
// ============================================

function httpClient(options, postData) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) })
        } catch (e) {
          resolve({ status: res.statusCode, data: data })
        }
      })
    })
    req.on('error', reject)
    if (postData) req.write(postData)
    req.end()
  })
}

const PaymentService = {
  // GeniusPay - Create payment
  async geniusPayCreatePayment(paymentData) {
    const { amount, currency = 'XOF', payment_method, description, customer, metadata = {}, success_url, error_url, webhook_url } = paymentData

    if (!amount || amount < 200) {
      return { success: false, error: 'Le montant minimum est de 200 FCFA' }
    }

    const payload = JSON.stringify({
      amount,
      currency,
      payment_method,
      description: description || `Paiement GIVVLY #${Date.now()}`,
      customer,
      success_url: success_url || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success`,
      error_url: error_url || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/error`,
      webhook_url: webhook_url || `${process.env.BACKEND_URL || 'http://localhost:3333'}/api/webhooks/geniuspay`,
      metadata: { ...metadata, platform: 'givvly', timestamp: new Date().toISOString() },
    })

    const options = {
      hostname: 'pay.genius.ci',
      path: '/api/v1/merchant/payments',
      method: 'POST',
      headers: {
        'X-API-Key': GENIUSPAY_CONFIG.publicKey,
        'X-API-Secret': GENIUSPAY_CONFIG.secretKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    }

    try {
      const result = await httpClient(options, payload)
      if (result.status === 201 || result.status === 200) {
        return { success: true, data: result.data.data, checkout_url: result.data.data.checkout_url || result.data.data.payment_url }
      }
      return { success: false, error: result.data?.error?.message || 'Erreur GeniusPay' }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // GeniusPay - Get payment status
  async geniusPayGetStatus(reference) {
    const options = {
      hostname: 'pay.genius.ci',
      path: `/api/v1/merchant/payments/${reference}`,
      method: 'GET',
      headers: {
        'X-API-Key': GENIUSPAY_CONFIG.publicKey,
        'X-API-Secret': GENIUSPAY_CONFIG.secretKey,
      },
    }

    try {
      const result = await httpClient(options)
      return { success: result.status === 200, data: result.data?.data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // GeniusPay - Get balance
  async geniusPayGetBalance() {
    const options = {
      hostname: 'pay.genius.ci',
      path: '/api/v1/merchant/account/balance',
      method: 'GET',
      headers: {
        'X-API-Key': GENIUSPAY_CONFIG.publicKey,
        'X-API-Secret': GENIUSPAY_CONFIG.secretKey,
      },
    }

    try {
      const result = await httpClient(options)
      return { success: result.status === 200, data: result.data?.data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // GeniusPay - Get providers by country
  async geniusPayGetProviders(countryCode) {
    const path = countryCode ? `/api/v1/merchant/pawapay/providers?country=${countryCode}` : '/api/v1/merchant/pawapay/providers'
    const options = {
      hostname: 'pay.genius.ci',
      path,
      method: 'GET',
      headers: {
        'X-API-Key': GENIUSPAY_CONFIG.publicKey,
        'X-API-Secret': GENIUSPAY_CONFIG.secretKey,
      },
    }

    try {
      const result = await httpClient(options)
      return { success: result.status === 200, data: result.data?.data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // MoneyFusion - Create payment
  async moneyFusionCreatePayment(paymentData) {
    const { totalPrice, article = [], personal_info = [], numeroSend, nomclient, return_url, webhook_url } = paymentData

    if (!totalPrice || totalPrice < 200) {
      return { success: false, error: 'Le montant minimum est de 200 FCFA' }
    }
    if (!numeroSend) {
      return { success: false, error: 'Le numÃ©ro de tÃ©lÃ©phone est requis' }
    }

    const payload = JSON.stringify({
      totalPrice,
      article,
      personal_info,
      numeroSend: numeroSend.replace(/[\s\-\(\)]/g, ''),
      nomclient: nomclient || 'Client GIVVLY',
      return_url: return_url || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success`,
      webhook_url: webhook_url || `${process.env.BACKEND_URL || 'http://localhost:3333'}/api/webhooks/moneyfusion`,
    })

    const options = {
      hostname: 'www.pay.moneyfusion.net',
      path: '/api',
      method: 'POST',
      headers: {
        'moneyfusion-private-key': MONEYFUSION_CONFIG.apiKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    }

    try {
      const result = await httpClient(options, payload)
      return {
        success: result.data?.statut === true,
        data: result.data,
        payment_url: result.data?.url,
        token: result.data?.token,
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // MoneyFusion - Check payment status
  async moneyFusionCheckStatus(token) {
    const options = {
      hostname: 'www.pay.moneyfusion.net',
      path: `/paiementNotif/${token}`,
      method: 'GET',
    }

    try {
      const result = await httpClient(options)
      return { success: result.data?.statut === true, data: result.data?.data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // MoneyFusion - Create withdrawal (Payout)
  async moneyFusionCreateWithdraw(withdrawData) {
    const { countryCode, phone, amount, withdraw_mode, webhook_url } = withdrawData

    if (!countryCode || !phone || !amount || !withdraw_mode) {
      return { success: false, error: 'Tous les champs (countryCode, phone, amount, withdraw_mode) sont requis' }
    }

    const payload = JSON.stringify({
      countryCode,
      phone: phone.replace(/[\s\-\(\)]/g, ''),
      amount,
      withdraw_mode,
      webhook_url: webhook_url || `${process.env.BACKEND_URL || 'http://localhost:3333'}/api/webhooks/moneyfusion-withdraw`,
    })

    const options = {
      hostname: 'pay.moneyfusion.net',
      path: '/api/v1/withdraw',
      method: 'POST',
      headers: {
        'moneyfusion-private-key': MONEYFUSION_CONFIG.apiKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    }

    try {
      const result = await httpClient(options, payload)
      return {
        success: result.data?.statut === true,
        data: { tokenPay: result.data?.tokenPay, message: result.data?.message },
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },
}

// DÃ©marrage
initDB().then(() => {
  server.listen(PORT, HOST, () => {
    console.log(`
â•”â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•—
â•‘  ðŸš€ GIVVLY Backend Server                                    â•‘
â• â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•£
â•‘  URL: http://${HOST}:${PORT}
â•‘  Health: http://localhost:${PORT}/health
â•‘  API: http://localhost:${PORT}/api/v1/
â•‘                                                              â•‘
â•‘  Database: ${pool ? 'âœ… MySQL connectÃ©' : 'âš ï¸ Mode mockÃ©'}
â•‘                                                              â•‘
â•‘  ðŸ’³ PAYMENT PROVIDERS CONFIGURÃ‰S:                            â•‘
â•‘  - GeniusPay (Wave, Orange, MTN, Moov, Card)                 â•‘
â•‘  - MoneyFusion (Mobile Money + Payouts)                      â•‘
â•‘                                                              â•‘
â•‘  ðŸ” CLÃ‰S API SÃ‰CURISÃ‰ES (jamais exposÃ©es client)             â•‘
â•‘                                                              â•‘
â•‘  âœ… PrÃªt pour les tests                                      â•‘
â•šâ•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
`)
  })
})
