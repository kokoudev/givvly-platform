import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'
import env from '#start/env'

const execAsync = promisify(exec)

/**
 * Service de backup automatique mensuel de la base de données
 * - Backup complet MySQL
 * - Rotation des anciens backups (garde 12 mois)
 * - Stockage sécurisé
 */
export default class BackupService {
  private static readonly BACKUP_DIR = join(process.cwd(), 'backups')
  private static readonly MAX_BACKUPS = 12 // Garde 12 mois de backups

  /**
   * Vérifie et effectue un backup si nécessaire (tous les 30 jours)
   */
  static async checkAndBackup(): Promise<{ backedUp: boolean; file?: string }> {
    const lastBackup = await this.getLastBackupDate()
    const thirtyDaysAgo = new Date(Date.now() - (30 * 24 * 60 * 60 * 1000))

    if (!lastBackup || lastBackup < thirtyDaysAgo) {
      return await this.createBackup()
    }

    return { backedUp: false, message: 'Backup récent déjà effectué' }
  }

  /**
   * Crée un backup MySQL complet
   */
  static async createBackup(): Promise<{ backedUp: boolean; file?: string; error?: string }> {
    try {
      // Créer le dossier backups s'il n'existe pas
      if (!existsSync(this.BACKUP_DIR)) {
        await mkdir(this.BACKUP_DIR, { recursive: true })
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)
      const filename = `givvly-backup-${timestamp}.sql`
      const filepath = join(this.BACKUP_DIR, filename)

      const dbConfig = {
        host: env.get('MYSQL_HOST', 'localhost'),
        port: env.get('MYSQL_PORT', '3306'),
        user: env.get('MYSQL_USER', 'root'),
        password: env.get('MYSQL_PASSWORD', 'root'),
        database: env.get('MYSQL_DATABASE', 'givvly_crowdfunding'),
      }

      // Commande mysqldump
      const command = `mysqldump -h${dbConfig.host} -P${dbConfig.port} -u${dbConfig.user} -p"${dbConfig.password}" ${dbConfig.database} > "${filepath}"`

      await execAsync(command, {
        shell: process.platform === 'win32' ? 'powershell' : '/bin/bash',
      })

      console.log('✅ Backup créé avec succès:', filename)

      // Nettoyer les anciens backups (garder seulement les 12 derniers)
      await this.cleanupOldBackups()

      // Mettre à jour la date du dernier backup
      await this.updateLastBackupDate()

      return {
        backedUp: true,
        file: filename,
      }
    } catch (error: any) {
      console.error('❌ Erreur lors du backup:', error.message)
      return {
        backedUp: false,
        error: error.message,
      }
    }
  }

  /**
   * Sauvegarde manuelle à la demande
   */
  static async manualBackup(): Promise<{ backedUp: boolean; file?: string; error?: string }> {
    console.log('🔄 Création d\'un backup manuel...')
    return await this.createBackup()
  }

  /**
   * Nettoie les anciens backups (garde MAX_BACKUPS)
   */
  private static async cleanupOldBackups(): Promise<void> {
    try {
      const files = await this.getBackupFiles()

      if (files.length > this.MAX_BACKUPS) {
        const toDelete = files.slice(0, files.length - this.MAX_BACKUPS)
        for (const file of toDelete) {
          const filepath = join(this.BACKUP_DIR, file)
          await this.deleteFile(filepath)
          console.log('🗑️ Ancien backup supprimé:', file)
        }
      }
    } catch (error) {
      console.error('Erreur lors du nettoyage des backups:', error)
    }
  }

  /**
   * Récupère la liste des fichiers de backup triés par date
   */
  private static async getBackupFiles(): Promise<string[]> {
    const { readdir } = await import('node:fs/promises')
    const files = await readdir(this.BACKUP_DIR)
    return files
      .filter(f => f.endsWith('.sql'))
      .sort()
  }

  /**
   * Supprime un fichier
   */
  private static async deleteFile(filepath: string): Promise<void> {
    const { unlink } = await import('node:fs/promises')
    await unlink(filepath)
  }

  /**
   * Met à jour la date du dernier backup
   */
  private static async updateLastBackupDate(): Promise<void> {
    const backupMetaPath = join(this.BACKUP_DIR, '.last-backup')
    await writeFile(backupMetaPath, new Date().toISOString())
  }

  /**
   * Récupère la date du dernier backup
   */
  private static async getLastBackupDate(): Promise<Date | null> {
    try {
      const backupMetaPath = join(this.BACKUP_DIR, '.last-backup')
      if (!existsSync(backupMetaPath)) {
        return null
      }
      const { readFile } = await import('node:fs/promises')
      const content = await readFile(backupMetaPath, 'utf-8')
      return new Date(content.trim())
    } catch {
      return null
    }
  }

  /**
   * Liste tous les backups disponibles
   */
  static async listBackups(): Promise<{ filename: string; size: string; date: string }[]> {
    try {
      const { stat } = await import('node:fs/promises')
      const files = await this.getBackupFiles()
      const backups = []

      for (const file of files) {
        const filepath = join(this.BACKUP_DIR, file)
        const stats = await stat(filepath)
        backups.push({
          filename: file,
          size: this.formatBytes(stats.size),
          date: stats.mtime.toLocaleString('fr-FR'),
        })
      }

      return backups.reverse() // Plus récent en premier
    } catch {
      return []
    }
  }

  /**
   * Formate la taille en octets
   */
  private static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  /**
   * Restaurer un backup
   */
  static async restoreBackup(filename: string): Promise<{ restored: boolean; error?: string }> {
    try {
      const filepath = join(this.BACKUP_DIR, filename)

      if (!existsSync(filepath)) {
        return { restored: false, error: 'Fichier de backup introuvable' }
      }

      const dbConfig = {
        host: env.get('MYSQL_HOST', 'localhost'),
        port: env.get('MYSQL_PORT', '3306'),
        user: env.get('MYSQL_USER', 'root'),
        password: env.get('MYSQL_PASSWORD', 'root'),
        database: env.get('MYSQL_DATABASE', 'givvly_crowdfunding'),
      }

      const command = `mysql -h${dbConfig.host} -P${dbConfig.port} -u${dbConfig.user} -p"${dbConfig.password}" ${dbConfig.database} < "${filepath}"`

      await execAsync(command, {
        shell: process.platform === 'win32' ? 'powershell' : '/bin/bash',
      })

      console.log('✅ Backup restauré avec succès:', filename)

      return { restored: true }
    } catch (error: any) {
      console.error('❌ Erreur lors de la restauration:', error.message)
      return { restored: false, error: error.message }
    }
  }
}
