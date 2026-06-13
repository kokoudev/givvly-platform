import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'

export default class UsersController {
  /**
   * Get current user profile
   */
  public async me({ auth, response }: HttpContext) {
    const user = await auth.use('api').authenticate()
    return response.ok({ 
      user: user.serialize({
        fields: {
          omit: ['passwordHash'],
        },
      })
    })
  }

  /**
   * Update current user profile
   */
  public async updateMe({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    
    const data = request.only([
      'firstName',
      'lastName',
      'phone',
      'countryCode',
      'profilePictureUrl',
      'bio'
    ])

    user.merge(data)
    await user.save()

    return response.ok({ 
      user: user.serialize({
        fields: {
          omit: ['passwordHash'],
        },
      })
    })
  }

  /**
   * Show a specific user profile
   */
  public async show({ params, response }: HttpContext) {
    const user = await User.findOrFail(params.id)
    return response.ok({ 
      user: user.serialize({
        fields: {
          omit: ['passwordHash'],
        },
      })
    })
  }
}
