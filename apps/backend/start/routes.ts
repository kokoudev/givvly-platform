import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

// Health check route
router.get('/health', async () => {
  return { status: 'OK', timestamp: new Date().toISOString() }
})

const UsersController = () => import('#controllers/Http/UsersController')
const ProfileController = () => import('#controllers/Http/ProfileController')
const CampaignsController = () => import('#controllers/Http/CampaignsController')
const DonationsController = () => import('#controllers/Http/DonationsController')
const KYCController = () => import('#controllers/Http/KYCController')
const WithdrawalsController = () => import('#controllers/Http/WithdrawalsController')
const NotificationsController = () => import('#controllers/Http/NotificationsController')
const AdminController = () => import('#controllers/Http/AdminController')
const PremiumController = () => import('#controllers/Http/PremiumController')
const PaymentProvidersController = () => import('#controllers/Http/PaymentProvidersController')
const CloudflareController = () => import('#controllers/Http/CloudflareController')
const SecurityController = () => import('#controllers/Http/SecurityController')
const SeoController = () => import('#controllers/Http/SeoController')
const AIController = () => import('#controllers/Http/AIController')
const AuthController = () => import('#controllers/Http/AuthController')
const PasswordController = () => import('#controllers/Http/PasswordController')

// API routes group
router.group(() => {
  // Auth routes
  router.group(() => {
    router.post('/register', [AuthController, 'register'])
    router.post('/login', [AuthController, 'login'])
    router.post('/login-google', [AuthController, 'loginGoogle'])
    router.post('/logout', [AuthController, 'logout']).middleware([middleware.auth()])
    router.post('/refresh', [AuthController, 'refresh'])
    router.post('/forgot-password', [AuthController, 'forgotPassword'])
    router.post('/reset-password', [AuthController, 'resetPassword'])
    router.post('/password', [AuthController, 'changePassword']).middleware([middleware.auth()])
  }).prefix('/auth').middleware([middleware.rateLimiter()])

  // Password management routes
  router.group(() => {
    router.post('/create-password', [PasswordController, 'createPassword']).middleware([middleware.auth()])
    router.post('/update-password', [PasswordController, 'updatePassword']).middleware([middleware.auth()])
    router.get('/status', [PasswordController, 'checkPasswordStatus']).middleware([middleware.auth()])
    router.post('/reset/initiate', [PasswordController, 'initiateReset'])
    router.post('/reset/verify', [PasswordController, 'verifyOtp'])
    router.post('/reset/confirm', [PasswordController, 'resetWithToken'])
  }).prefix('/password')

  // User routes
  router.group(() => {
    router.get('/me', [UsersController, 'me'])
    router.put('/me', [UsersController, 'updateMe'])
    router.get('/:id', [UsersController, 'show'])
  }).prefix('/users').middleware([middleware.auth()])

  // Profile routes (authenticated)
  router.group(() => {
    router.get('/me', [ProfileController, 'getProfile'])
    router.put('/me', [ProfileController, 'updateProfile'])
    router.post('/me/upload-picture', [ProfileController, 'uploadProfilePicture'])
    router.delete('/me/picture', [ProfileController, 'deleteProfilePicture'])
    router.get('/:id', [ProfileController, 'show'])
  }).prefix('/profile').middleware([middleware.auth()])

  // Campaign routes
  router.group(() => {
    router.get('/', [CampaignsController, 'index'])
    router.post('/', [CampaignsController, 'store'])
    router.get('/:id', [CampaignsController, 'show'])
    router.put('/:id', [CampaignsController, 'update'])
    router.delete('/:id', [CampaignsController, 'destroy'])
    router.post('/:id/donate', [CampaignsController, 'donate'])
  }).prefix('/campaigns').middleware([middleware.auth()])

  // Donation routes
  router.group(() => {
    router.get('/', [DonationsController, 'index'])
    router.get('/:id', [DonationsController, 'show'])
  }).prefix('/donations').middleware([middleware.auth()])

  // KYC routes
  router.group(() => {
    router.post('/', [KYCController, 'store'])
    router.get('/me', [KYCController, 'getMyKyc'])
    router.get('/:id', [KYCController, 'show'])
    router.post('/:id/approve', [KYCController, 'approve'])
    router.post('/:id/reject', [KYCController, 'reject'])
  }).prefix('/kyc').middleware([middleware.auth()])

  // Withdrawal routes
  router.group(() => {
    router.get('/', [WithdrawalsController, 'index'])
    router.post('/', [WithdrawalsController, 'store'])
    router.get('/:id', [WithdrawalsController, 'show'])
    router.post('/:id/verify', [WithdrawalsController, 'verify'])
  }).prefix('/withdrawals').middleware([middleware.auth()])

  // Notification routes
  router.group(() => {
    router.get('/', [NotificationsController, 'index'])
    router.post('/:id/read', [NotificationsController, 'markAsRead'])
  }).prefix('/notifications').middleware([middleware.auth()])

  // Admin routes
  router.group(() => {
    // Dashboard
    router.get('/dashboard', [AdminController, 'dashboard'])

    // User management
    router.get('/users', [AdminController, 'listUsers'])
    router.get('/users/:id', [AdminController, 'getUser'])
    router.post('/users/:id/ban', [AdminController, 'banUser'])
    router.post('/users/:id/unban', [AdminController, 'unbanUser'])
    router.post('/users/:id/premium', [AdminController, 'updateUserPremiumStatus'])
    router.delete('/users/:id', [AdminController, 'deleteUser'])
    router.delete('/users/:id/permanent', [AdminController, 'permanentlyDeleteUser'])

    // KYC management
    router.get('/kyc/pending', [AdminController, 'getPendingKYC'])
    router.get('/kyc/verified', [AdminController, 'getVerifiedKYC'])
    router.post('/kyc/:id/approve', [AdminController, 'approveKYC'])
    router.post('/kyc/:id/reject', [AdminController, 'rejectKYC'])

    // Campaign management
    router.get('/campaigns', [AdminController, 'listCampaigns'])
    router.get('/campaigns/:id', [AdminController, 'getCampaign'])
    router.post('/campaigns/:id/ban', [AdminController, 'banCampaign'])
    router.post('/campaigns/:id/restore', [AdminController, 'restoreCampaign'])
    router.delete('/campaigns/:id', [AdminController, 'deleteCampaign'])
    router.delete('/campaigns/:id/permanent', [AdminController, 'permanentlyDeleteCampaign'])
    router.put('/campaigns/:id', [AdminController, 'updateCampaign'])

    // Donations view (with phone visibility logic)
    router.get('/donations', [AdminController, 'getDonations'])

    // Moderation reports
    router.get('/reports', [AdminController, 'getReports'])
    router.post('/reports/:id/resolve', [AdminController, 'resolveReport'])

    // Password rotation (IA Hugging Face)
    router.post('/rotate-password', [AdminController, 'rotatePassword'])

    // Backups
    router.get('/backups', [AdminController, 'listBackups'])
    router.post('/backups/create', [AdminController, 'createBackup'])
    router.post('/backups/restore/:filename', [AdminController, 'restoreBackup'])
  }).prefix('/admin').middleware([middleware.auth(), middleware.admin()])

  // Premium routes
  router.group(() => {
    router.post('/subscribe', [PremiumController, 'subscribe'])
  }).prefix('/premium').middleware([middleware.auth()])

  // Payment provider routes (AI Agent)
  router.group(() => {
    router.post('/', [PaymentProvidersController, 'store'])
    router.get('/', [PaymentProvidersController, 'index'])
    router.get('/:id', [PaymentProvidersController, 'show'])
    router.put('/:id', [PaymentProvidersController, 'update'])
    router.delete('/:id', [PaymentProvidersController, 'destroy'])
    router.post('/:id/test', [PaymentProvidersController, 'testConnection'])
  }).prefix('/payment-providers').middleware([middleware.auth(), middleware.admin()])

  // Cloudflare storage routes (AI Agent)
  router.group(() => {
    router.post('/setup', [CloudflareController, 'setup'])
    router.post('/test-connection', [CloudflareController, 'testConnection'])
    router.post('/upload-campaign-images', [CloudflareController, 'uploadCampaignImages'])
  }).prefix('/cloudflare').middleware([middleware.auth()])

  // Security routes (AI Agent)
  router.group(() => {
    router.get('/sast', [SecurityController, 'sast'])
    router.get('/dast', [SecurityController, 'dast'])
    router.get('/dependencies', [SecurityController, 'dependencies'])
    router.get('/secrets', [SecurityController, 'secrets'])
    router.get('/encryption', [SecurityController, 'encryption'])
    router.get('/owasp', [SecurityController, 'owasp'])
    router.get('/audit', [SecurityController, 'audit'])
  }).prefix('/security').middleware([middleware.auth(), middleware.admin()])

  // SEO routes (AI Agent)
  router.group(() => {
    router.get('/audit', [SeoController, 'audit'])
    router.get('/sitemap.xml', [SeoController, 'sitemap'])
    router.get('/robots.txt', [SeoController, 'robots'])
  }).prefix('/seo').middleware([middleware.auth(), middleware.admin()])

  // AI Description route
  router.post('/ai/description', [AIController, 'generateDescription'])
}).prefix('/api/v1')

// Fallback route for SPA
router.get('*', ({ response }) => {
  return response.sendView('app')
})