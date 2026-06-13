# 📦 Installation de MySQL pour GIVVLY

## Option 1 : MySQL Community Server (Recommandé)

### Étapes d'installation :

1. **Télécharger MySQL**
   - Va sur : https://dev.mysql.com/downloads/mysql/
   - Choisis "MySQL Installer for Windows"
   - Télécharge et installe

2. **Pendant l'installation**
   - Choisis "Developer Default" ou "Server only"
   - Mot de passe root : `root` (ou celui que tu veux)
   - Port : `3306`

3. **Vérifier l'installation**
   ```bash
   mysql --version
   ```

4. **Exécuter la migration**
   ```bash
   cd "F:\PPE\Nouveau dossier\givvly-platform"
   mysql -u root -proot < DATABASE_SETUP.sql
   ```

## Option 2 : MariaDB (Alternative légère)

1. **Télécharger MariaDB**
   - https://mariadb.org/download/
   - Choisis la version Windows

2. **Installation**
   - Suis l'assistant d'installation
   - Mot de passe root : `root`

3. **Exécuter la migration**
   ```bash
   mysql -u root -proot < DATABASE_SETUP.sql
   ```

## Option 3 : XAMPP (Tout-en-un)

1. **Télécharger XAMPP**
   - https://www.apachefriends.org/
   - Installe XAMPP

2. **Démarrer MySQL**
   - Ouvre le panneau de contrôle XAMPP
   - Clique "Start" sur MySQL

3. **Exécuter la migration**
   - Ouvre PowerShell
   - Va dans le dossier : `cd "F:\PPE\Nouveau dossier\givvly-platform"`
   - Exécute : `C:\xampp\mysql\bin\mysql.exe -u root < DATABASE_SETUP.sql`

## Option 4 : Docker (Pour développeurs)

```bash
docker run --name givvly-mysql -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8
```

Puis exécute la migration.

---

## 🚀 Après l'installation de MySQL

### Méthode 1 : Script automatique
Double-clique sur :
```
run_migration.bat
```

### Méthode 2 : Commande manuelle
```bash
cd "F:\PPE\Nouveau dossier\givvly-platform"
mysql -u root -proot < DATABASE_SETUP.sql
```

### Méthode 3 : Via phpMyAdmin (si XAMPP)
1. Ouvre http://localhost/phpmyadmin
2. Crée la base `givvly_crowdfunding`
3. Importe le fichier `DATABASE_SETUP.sql`

---

## ✅ Vérification

Après migration, vérifie que tout est OK :

```bash
mysql -u root -proot -e "USE givvly_crowdfunding; SHOW TABLES;"
```

Tu devrais voir 12 tables + 2 vues.

---

## 🔧 En cas de problème

### Erreur : "Access denied"
```bash
# Réinitialiser le mot de passe root
mysqld --skip-grant-tables
# Puis dans un autre terminal:
mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'root';"
```

### Erreur : "Command not found"
Ajoute MySQL au PATH Windows :
1. Panneau de configuration → Système
2. Paramètres système avancés → Variables d'environnement
3. Dans "Path", ajoute : `C:\Program Files\MySQL\MySQL Server 8.0\bin`

---

## 📞 Support

Si tu rencontres des problèmes, consulte :
- https://dev.mysql.com/doc/
- https://mariadb.com/kb/en/
