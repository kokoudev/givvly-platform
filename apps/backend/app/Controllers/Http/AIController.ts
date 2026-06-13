import { HttpContext } from '@adonisjs/core/http'
import LlmService from '#services/ai/LlmService'

export default class AIController {
  private llmService = new LlmService()

  /**
   * Génère une description de campagne complète à partir d'une description courte du problème
   * L'utilisateur décrit simplement son problème en quelques mots/phrases
   * L'IA se charge de rédiger une campagne persuasive complète (max 500 mots)
   */
  public async generateDescription({ request, response }: HttpContext) {
    const {
      problem,
      title,
      amount,
      currency,
      category,
    } = request.only([
      'problem',
      'title',
      'amount',
      'currency',
      'category',
    ])

    // Validation - problem est le seul champ vraiment requis
    if (!problem || problem.trim().length < 10) {
      return response.badRequest({
        message: 'Le champ "problem" est requis et doit contenir au moins 10 caractères. Décrivez brièvement votre problème/situation, l\'IA se chargera de rédiger la campagne complète.',
      })
    }

    try {
      // Générer la description avec le nouveau service simplifié
      const description = await this.llmService.generateDescription({
        problem: problem.trim(),
        title,
        amount,
        currency,
        category,
      })

      return response.ok({
        success: true,
        description,
        wordCount: description.split(/\s+/).length,
        message: 'Description générée avec succès par IA (max 500 mots)',
      })
    } catch (error) {
      console.error('Erreur génération IA:', error)
      return response.internalServerError({
        message: 'Échec de la génération de la description',
        error: error.message,
      })
    }
  }
}
