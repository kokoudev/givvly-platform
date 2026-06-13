import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import fs from 'fs/promises'
import path from 'path'

export default class ProfileController {
  /**
   * Get current user's profile
   */
  public async getProfile({ auth, response }: HttpContext) {
    const user = await auth.use('api').authenticate()
    return response.ok({
      user: user.serialize({
        fields: {
          omit: ['passwordHash'],
        },
      }),
    })
  }

  /**
   * Update user profile
   */
  public async updateProfile({ auth, request, response }: HttpContext) {
    const user = await auth.use('api').authenticate()

    const data = request.only([
      'firstName',
      'lastName',
      'bio',
      'phone',
      'countryCode',
    ])

    user.merge(data)
    await user.save()

    return response.ok({
      message: 'Profile updated successfully',
      user: user.serialize({
        fields: {
          omit: ['passwordHash'],
        },
      }),
    })
  }

  /**
   * Upload profile picture
   */
  public async uploadProfilePicture({ auth, request, response }: HttpContext) {
    const user = await auth.use('api').authenticate()

    const profilePicture = request.file('profilePicture', {
      size: '2mb',
      extnames: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    })

    if (!profilePicture) {
      return response.badRequest({ message: 'No file provided' })
    }

    if (!profilePicture.isValid) {
      return response.badRequest({
        message: profilePicture.errors[0]?.message || 'Invalid file',
      })
    }

    try {
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'profiles')
      await fs.mkdir(uploadsDir, { recursive: true })

      // Generate unique filename
      const filename = `${user.id}-${Date.now()}-${profilePicture.filename}`
      const filePath = path.join(uploadsDir, filename)

      // Move file to uploads directory
      await profilePicture.move(uploadsDir, {
        name: filename,
      })

      // Update user profile picture URL
      const profilePictureUrl = `/uploads/profiles/${filename}`
      user.profilePictureUrl = profilePictureUrl
      await user.save()

      return response.ok({
        message: 'Profile picture updated successfully',
        user: user.serialize({
          fields: {
            omit: ['passwordHash'],
          },
        }),
        profilePictureUrl,
      })
    } catch (error: any) {
      console.error('Profile picture upload error:', error)
      return response.internalServerError({
        message: 'Failed to upload profile picture',
        error: error.message,
      })
    }
  }

  /**
   * Delete profile picture
   */
  public async deleteProfilePicture({ auth, response }: HttpContext) {
    const user = await auth.use('api').authenticate()

    if (user.profilePictureUrl) {
      try {
        // Extract filename from URL
        const filename = user.profilePictureUrl.split('/').pop()
        if (filename) {
          const filePath = path.join(
            process.cwd(),
            'public',
            'uploads',
            'profiles',
            filename
          )
          
          // Delete file if it exists
          try {
            await fs.unlink(filePath)
          } catch (err) {
            // File might not exist, continue anyway
          }
        }
      } catch (error) {
        // Log but don't fail
        console.error('Error deleting profile picture:', error)
      }
    }

    user.profilePictureUrl = null
    await user.save()

    return response.ok({
      message: 'Profile picture deleted successfully',
      user: user.serialize({
        fields: {
          omit: ['passwordHash'],
        },
      }),
    })
  }

  /**
   * Get user by ID (public profile)
   */
  public async show({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)

    return response.ok({
      user: user.serialize({
        fields: {
          omit: ['passwordHash', 'emailVerified', 'twoFactorEnabled', 'kycStatus'],
        },
      }),
    })
  }
}
