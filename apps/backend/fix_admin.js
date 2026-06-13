const fs = require('fs');

let serverFile = fs.readFileSync('server.js', 'utf8');

// The new unified admin block
const newAdminBlock = `
      // ============================================
      // UNIFIED ADMIN API
      // ============================================
      if (pathname.startsWith('/api/v1/admin/')) {
        const decoded = authenticateRequest(req)
        if (!decoded || decoded.role !== 'admin') {
          res.writeHead(403)
          res.end(JSON.stringify({ message: 'Accès refusé. Réservé aux administrateurs.' }))
          return
        }

        // 1. Dashboard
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

            const [usersRes] = await pool.query('SELECT id, email, first_name as firstName, last_name as lastName, role, is_active as isActive, kyc_status as kycStatus, provider, created_at as createdAt FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 10')
            const [campaignsRes] = await pool.query('SELECT c.id, c.title, c.target_amount as targetAmount, c.raised_amount as raisedAmount, c.status, c.created_at as createdAt, u.email as creatorEmail FROM campaigns c LEFT JOIN users u ON c.creator_id = u.id WHERE c.deleted_at IS NULL ORDER BY c.created_at DESC LIMIT 10')
            recentUsers = usersRes
            recentCampaigns = campaignsRes
          } else {
            stats = { totalUsers: 0, activeUsers: 0, bannedUsers: 0, totalCampaigns: 0, activeCampaigns: 0, totalDonations: 0, totalAmount: 0 }
            recentUsers = []
            recentCampaigns = []
          }
          res.writeHead(200)
          res.end(JSON.stringify({ stats, recentUsers, recentCampaigns }))
          return
        }

        // 2. Users List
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

        // 3. User Status update
        const matchUserStatus = pathname.match(/^\\/api\\/v1\\/admin\\/users\\/([^/]+)\\/status$/)
        if (matchUserStatus && req.method === 'POST') {
          const userId = matchUserStatus[1]
          if (pool) {
            const body = await getRequestBody(req)
            const { isActive } = JSON.parse(body || '{}')
            await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [isActive, userId])
          }
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Statut utilisateur mis à jour' }))
          return
        }

        // 4. Campaigns List
        if (pathname === '/api/v1/admin/campaigns' && req.method === 'GET') {
          if (pool) {
            const [campaigns] = await pool.query('SELECT c.id, c.title, c.description, c.category, c.target_amount as targetAmount, c.raised_amount as raisedAmount, c.status, c.image_url as imageUrl, c.created_at as createdAt, c.end_date as endDate, c.creator_id as creatorId, u.email as creatorEmail, u.first_name as creatorName FROM campaigns c LEFT JOIN users u ON c.creator_id = u.id WHERE c.deleted_at IS NULL ORDER BY c.created_at DESC')
            res.writeHead(200)
            res.end(JSON.stringify({ campaigns }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ campaigns: [] }))
          }
          return
        }

        // 5. Campaign Status Update
        const matchCampStatus = pathname.match(/^\\/api\\/v1\\/admin\\/campaigns\\/([^/]+)\\/status$/)
        if (matchCampStatus && req.method === 'POST') {
          const campaignId = matchCampStatus[1]
          if (pool) {
            const body = await getRequestBody(req)
            const { status } = JSON.parse(body || '{}')
            await pool.query('UPDATE campaigns SET status = ? WHERE id = ?', [status, campaignId])
          }
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Statut campagne mis à jour' }))
          return
        }

        // 6. Campaign Suspend
        const matchCampSuspend = pathname.match(/^\\/api\\/v1\\/admin\\/campaigns\\/([^/]+)\\/suspend$/)
        if (matchCampSuspend && req.method === 'POST') {
          const campaignId = matchCampSuspend[1]
          if (pool) {
            await pool.query('UPDATE campaigns SET status = "SUSPENDED" WHERE id = ?', [campaignId])
          }
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Campagne suspendue' }))
          return
        }

        // 7. KYC Pending List
        if (pathname === '/api/v1/admin/kyc/pending' && req.method === 'GET') {
          if (pool) {
            const [users] = await pool.query("SELECT id as userId, email, first_name as firstName, last_name as lastName, kyc_document_url as documentUrl, kyc_selfie_url as selfieUrl, updated_at as createdAt FROM users WHERE kyc_status = 'SUBMITTED'")
            const kycDocuments = users.map(u => ({
              id: 'kyc_' + u.userId,
              userId: u.userId,
              documentType: 'ID_CARD',
              documentUrl: u.documentUrl || '',
              selfieUrl: u.selfieUrl || '',
              status: 'PENDING',
              createdAt: u.createdAt,
              user: { email: u.email, firstName: u.firstName, lastName: u.lastName }
            }))
            res.writeHead(200)
            res.end(JSON.stringify({ kycDocuments }))
          } else {
            res.writeHead(200)
            res.end(JSON.stringify({ kycDocuments: [] }))
          }
          return
        }

        // 8. KYC Approve
        const matchApprove = pathname.match(/^\\/api\\/v1\\/admin\\/kyc\\/([^/]+)\\/approve$/)
        if (matchApprove && req.method === 'POST') {
          const kycId = matchApprove[1]
          const userId = kycId.replace('kyc_', '')
          if (pool) {
            await pool.query("UPDATE users SET kyc_status = 'VERIFIED' WHERE id = ?", [userId])
          }
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'KYC approuvé' }))
          return
        }

        // 9. KYC Reject
        const matchReject = pathname.match(/^\\/api\\/v1\\/admin\\/kyc\\/([^/]+)\\/reject$/)
        if (matchReject && req.method === 'POST') {
          const kycId = matchReject[1]
          const userId = kycId.replace('kyc_', '')
          if (pool) {
            await pool.query("UPDATE users SET kyc_status = 'REJECTED' WHERE id = ?", [userId])
          }
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'KYC rejeté' }))
          return
        }

        // 10. Reports List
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

        // 11. Reports Resolve
        const matchResolve = pathname.match(/^\\/api\\/v1\\/admin\\/reports\\/([^/]+)\\/resolve$/)
        if (matchResolve && req.method === 'POST') {
          const reportId = matchResolve[1]
          if (pool) {
            const body = await getRequestBody(req)
            const { resolution, admin_note } = JSON.parse(body || '{}')
            await pool.query("UPDATE reports SET status = ?, motive = CONCAT(motive, '\\n[Note Admin: ', ?, ']') WHERE id = ?", [resolution, admin_note || '', reportId])
            if (resolution === 'SUSPENDED') {
              const [reports] = await pool.query('SELECT campaign_id FROM reports WHERE id = ?', [reportId])
              if (reports.length > 0) {
                await pool.query("UPDATE campaigns SET status = 'SUSPENDED' WHERE id = ?", [reports[0].campaign_id])
              }
            }
          }
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Signalement résolu' }))
          return
        }

        // 12. Backups
        if (pathname === '/api/v1/admin/backups' && req.method === 'GET') {
          res.writeHead(200)
          res.end(JSON.stringify({ backups: [{ id: '1', date: new Date().toISOString(), size: '15MB', status: 'COMPLETED', file: 'backup-1.sql' }] }))
          return
        }

        // 13. Create Backup
        if (pathname === '/api/v1/admin/backups/create' && req.method === 'POST') {
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Sauvegarde créée' }))
          return
        }

        // 14. Rotate Password
        if (pathname === '/api/v1/admin/rotate-password' && req.method === 'POST') {
          res.writeHead(200)
          res.end(JSON.stringify({ message: 'Rotation du mot de passe effectuée' }))
          return
        }

        // Fallback for missing admin routes
        res.writeHead(404)
        res.end(JSON.stringify({ message: 'Admin API endpoint not found' }))
        return
      }
`;

// Find the start and end of the first admin block
const startIdx1 = serverFile.indexOf('// Dashboard admin');
const endIdx1 = serverFile.indexOf('// Auth login');

// Find the start and end of the second admin block
const startIdx2 = serverFile.indexOf('// ADMIN API\\n      // ============================================');
let endIdx2 = serverFile.indexOf('// ============================================\\n      // WITHDRAWALS API');

if (startIdx1 === -1 || endIdx1 === -1 || startIdx2 === -1 || endIdx2 === -1) {
  console.log("Could not find blocks. Aborting.");
  process.exit(1);
}

// Remove the second block and the first block, then insert the new block where the first block was.
// Actually, it's safer to just replace everything from startIdx1 to endIdx1 with the new block,
// and replace everything from startIdx2 to endIdx2 with nothing.
const beforeBlock1 = serverFile.substring(0, startIdx1);
const betweenBlocks = serverFile.substring(endIdx1, startIdx2);
const afterBlock2 = serverFile.substring(endIdx2);

const newServerFile = beforeBlock1 + newAdminBlock + '\\n\\n' + betweenBlocks + afterBlock2;

fs.writeFileSync('server.js', newServerFile);
console.log("Replaced admin blocks successfully!");
