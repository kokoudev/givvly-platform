import env from '#start/env'

export default class LlmService {
  private hfApiKey: string
  private hfModel: string

  constructor() {
    this.hfApiKey = env.get('HUGGINGFACE_API_KEY', '')
    this.hfModel = env.get('HUGGINGFACE_MODEL', 'mistralai/Mistral-7B-Instruct-v0.3')
  }

  /**
   * Génère une description complète de campagne à partir d'une description courte du problème
   * L'IA se charge de tout rédiger de manière persuasive
   * Maximum 500 mots
   */
  async generateDescription({
    problem,
    title,
    amount,
    currency,
    category,
  }: {
    problem: string
    title?: string
    amount?: string
    currency?: string
    category?: string
  }): Promise<string> {
    // Construire le prompt optimisé pour Hugging Face
    const prompt = this.buildOptimizedPrompt(problem, title, amount, currency, category)

    // Appeler Hugging Face Inference API
    const generatedText = await this.callHuggingFace(prompt)

    // Formater et limiter à 500 mots max
    return this.formatAndLimitWords(generatedText, 500)
  }

  /**
   * Construit un prompt optimisé pour l'IA
   */
  private buildOptimizedPrompt(
    problem: string,
    title?: string,
    amount?: string,
    currency?: string,
    category?: string
  ): string {
    return `Tu es un expert en rédaction de campagnes de crowdfunding pour la plateforme GIVVLY.

RÈGLES DE RÉDACTION:
- Maximum 500 mots
- Ton émotionnel mais authentique
- Structure: Problème → Solution → Impact → Appel à l'action
- Utilise des chiffres concrets
- Crée un sentiment d'urgence
- Inclus un appel à l'action clair

CONTEXTE:
${title ? `Titre de la campagne: ${title}` : ''}
${category ? `Catégorie: ${category}` : ''}
${amount && currency ? `Montant demandé: ${amount} ${currency}` : ''}

PROBLÈME À RÉSOUDRE:
${problem}

Rédige une description de campagne persuasive et complète en français:`
  }

  /**
   * Appelle l'API Hugging Face (gratuit, 30k tokens/mois)
   */
  private async callHuggingFace(prompt: string): Promise<string> {
    if (!this.hfApiKey) {
      console.warn('⚠️ HUGGINGFACE_API_KEY non configurée, utilisation du mode fallback')
      return this.fallbackGenerate(prompt)
    }

    try {
      const response = await fetch(
        `https://api-inference.huggingface.co/models/${this.hfModel}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.hfApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              max_new_tokens: 1500, // ~500 mots
              temperature: 0.7,
              top_p: 0.95,
              do_sample: true,
              return_full_text: false,
            },
          }),
        }
      )

      if (!response.ok) {
        const error = await response.json()
        console.error('Erreur Hugging Face:', error)
        throw new Error(`Hugging Face API error: ${response.status}`)
      }

      const result = await response.json()

      // Hugging Face retourne un tableau de résultats
      if (Array.isArray(result) && result[0]?.generated_text) {
        return result[0].generated_text
      } else if (result.generated_text) {
        return result.generated_text
      }

      return this.fallbackGenerate(prompt)
    } catch (error) {
      console.error('Erreur lors de l\'appel à Hugging Face:', error)
      return this.fallbackGenerate(prompt)
    }
  }

  /**
   * Fallback si Hugging Face n'est pas disponible
   */
  private fallbackGenerate(prompt: string): string {
    // Extraction simple du problème pour générer une description template
    const problemMatch = prompt.match(/PROBLÈME À RÉSOUDRE:\n([\s\S]*?)(?:\n\n|$)/)
    const problem = problemMatch ? problemMatch[1].trim() : 'ce projet important'

    return `🎯 UN PROJET QUI NOUS TIENT À CŒUR

Nous faisons face à un défi important: ${problem.substring(0, 200)}...

💡 NOTRE SOLUTION

Nous avons développé une approche concrète pour résoudre ce problème. Votre soutien nous permettra de passer à l'action immédiatement.

📊 IMPACT CONCRET

Chaque contribution fait la différence:
- 1000 FCFA: Aide matérielle directe
- 5000 FCFA: Soutien pour une famille
- 10000 FCFA: Impact significatif
- 50000 FCFA: Transformation majeure

⏰ POURQUOI AGIR MAINTENANT?

La situation est urgente. Plus nous attendons, plus le problème s'aggrave. Votre don aujourd'hui aura un impact décuplé.

🙏 APPEL À L'ACTION

"Ensemble, nous pouvons changer les choses. Même 1000 FCFA fait la différence!"

Rejoignez notre mouvement. Faites un don maintenant et soyez acteur du changement.

Merci pour votre générosité! 🙏

---
Généré par GIVVLY IA - Plateforme de crowdfunding solidaire`
  }

  /**
   * Formate le texte et limite le nombre de mots
   */
  private formatAndLimitWords(text: string, maxWords: number): string {
    // Nettoyer le texte
    let cleaned = text
      .replace(/\n{3,}/g, '\n\n') // Supprimer les sauts de ligne multiples
      .replace(/\s+/g, ' ') // Supprimer les espaces multiples
      .trim()

    // Compter les mots
    const words = cleaned.split(/\s+/)
    if (words.length <= maxWords) {
      return cleaned
    }

    // Tronquer au nombre de mots max
    const truncated = words.slice(0, maxWords).join(' ')
    return truncated + '\n\n...(suite dans la campagne complète)'
  }

  /**
   * Optimise un prompt avec les principes Roo Code
   */
  optimizePrompt(prompt: string): string {
    return prompt
      .replace(/\s+/g, ' ')
      .replace(/[.!?]+/g, '.')
      .trim()
  }

  /**
   * Compression Caveman - supprime les redondances
   */
  compressWithCaveman(text: string): string {
    const sentences = text.split('. ')
    const uniqueSentences = [...new Set(sentences)]
    return uniqueSentences.join('. ')
  }

  /**
   * RAG - récupère des descriptions similaires (mock pour l'instant)
   */
  async retrieveSimilarDescriptions(category: string): Promise<string[]> {
    return [
      `Campagne similaire 1 dans ${category}`,
      `Campagne similaire 2 dans ${category}`,
    ]
  }

  /**
   * Test de qualité de prompt avec Promptfoo (simulé)
   */
  async testPromptWithPromptfoo(prompt: string, variables: Record<string, string>): Promise<{ score: number; feedback: string[] }> {
    const score = Math.min(100, Math.max(50,
      50 +
      (prompt.length > 100 ? 20 : 0) +
      (prompt.includes('urgent') || prompt.includes('urgence') ? 10 : 0) +
      (variables.title && variables.title.length > 5 ? 5 : 0) +
      (variables.amount && !isNaN(parseFloat(variables.amount)) ? 5 : 0)
    ))

    const feedback = []
    if (score < 70) feedback.push('Ajoutez plus de détails émotionnels')
    if (score < 80) feedback.push('Soyez plus spécifique sur l\'impact')
    if (score >= 90) feedback.push('Excellente qualité de prompt')

    return { score, feedback }
  }
}
