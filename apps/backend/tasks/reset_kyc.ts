import User from '#models/User'

export default class ResetKycStatus {
  static async run() {
    try {
      const user = await User.findBy('email', 'newordi16@gmail.com')
      if (user) {
        user.kycStatus = 'NOT_STARTED'
        await user.save()
        console.log('✅ KYC status reset to NOT_STARTED for newordi16@gmail.com')
      } else {
        console.log('❌ User not found')
      }
    } catch (error) {
      console.error('❌ Error:', error)
    }
  }
}
