# FreightMind EC2 - Variables d'environnement requises

## Variables critiques à configurer sur votre instance EC2

### 1. Variables de paiement (OBLIGATOIRES pour Stripe/PayPal)
```bash
# Stripe (Production)
export STRIPE_SECRET_KEY="sk_live_VOTRE_CLE_STRIPE_SECRETE"
export STRIPE_PUBLISHABLE_KEY="pk_live_VOTRE_CLE_STRIPE_PUBLIQUE"

# PayPal (Production)
export PAYPAL_CLIENT_ID="VOTRE_PAYPAL_CLIENT_ID"
export PAYPAL_CLIENT_SECRET="VOTRE_PAYPAL_CLIENT_SECRET"
```

### 2. Services Google Maps (OBLIGATOIRE)
```bash
# Google Maps API (same key for both)
export GOOGLE_MAPS_API_KEY="VOTRE_CLE_GOOGLE_MAPS"
export VITE_GOOGLE_MAPS_API_KEY="VOTRE_CLE_GOOGLE_MAPS"
```

### 3. Intelligence Artificielle (OBLIGATOIRE)
```bash
# Anthropic Claude
export ANTHROPIC_API_KEY="VOTRE_CLE_ANTHROPIC"
```

### 4. Base de données (OBLIGATOIRE)
```bash
# PostgreSQL Connection
export DATABASE_URL="postgresql://username:password@host:port/database"
```

### 5. Configuration de session (OBLIGATOIRE)
```bash
# Session security (generate a strong random string)
export SESSION_SECRET="votre_secret_session_super_securise_minimum_32_caracteres"
```

### 6. Configuration de l'application
```bash
# Application settings
export NODE_ENV="production"
export PORT="3000"
export FRONTEND_URL="https://freightmind.co"
export BACKEND_URL="https://freightmind.co"
export CORS_ORIGIN="https://freightmind.co"
export DOMAIN="freightmind.co"
```

### 7. Services AWS (Optionnel mais recommandé)
```bash
# AWS Services
export AWS_ACCESS_KEY_ID="VOTRE_AWS_ACCESS_KEY"
export AWS_SECRET_ACCESS_KEY="VOTRE_AWS_SECRET_KEY"  
export AWS_REGION="us-east-1"
```

### 8. Email SMTP (Optionnel)
```bash
# Email configuration
export SMTP_HOST="smtp.gmail.com"
export SMTP_PORT="587"
export SMTP_USER="votre_email@gmail.com"
export SMTP_PASS="votre_mot_de_passe_email"
```

## Instructions de déploiement

### Étape 1: Exécuter le script de configuration
```bash
# Sur votre instance EC2, en tant que root
sudo bash ec2-setup-script.sh
```

### Étape 2: Configurer les variables d'environnement
```bash
# Éditer le fichier .env créé
sudo nano /var/www/freightmind/.env

# Remplacer toutes les valeurs placeholder avec vos vraies clés API
```

### Étape 3: Déployer l'application
```bash
# Cloner votre code dans le répertoire
cd /var/www/freightmind
sudo -u freightmind git clone https://github.com/votre-repo/freightmind.git .

# Installer les dépendances
sudo -u freightmind npm install

# Construire l'application
sudo -u freightmind npm run build

# Démarrer avec PM2
sudo -u freightmind pm2 start ecosystem.config.js
```

### Étape 4: Configurer SSL avec Certbot
```bash
# Obtenir les certificats SSL pour freightmind.co
sudo certbot --nginx -d freightmind.co -d www.freightmind.co
```

### Étape 5: Démarrer les services
```bash
# Démarrer Nginx et FreightMind
sudo systemctl start nginx
sudo systemctl start freightmind

# Vérifier le statut
sudo systemctl status freightmind
sudo systemctl status nginx
```

## Diagnostic et résolution des problèmes

### Vérifier les logs de l'application
```bash
# Logs PM2
sudo -u freightmind pm2 logs freightmind

# Logs système  
sudo journalctl -u freightmind -f

# Logs Nginx
sudo tail -f /var/log/nginx/error.log
```

### Vérifier la configuration
```bash
# Tester Nginx
sudo nginx -t

# Vérifier les variables d'environnement
sudo -u freightmind printenv | grep -E "STRIPE|PAYPAL|ANTHROPIC|GOOGLE"

# Vérifier la connexion à la base de données
sudo -u freightmind psql $DATABASE_URL -c "SELECT version();"
```

### Redémarrer l'application
```bash
# Redémarrage complet
sudo -u freightmind pm2 restart freightmind
sudo systemctl reload nginx

# Ou utiliser le script de déploiement
sudo freightmind-deploy
```

## Sécurité importante

### Permissions des fichiers
- `.env`: 600 (lecture seule pour le propriétaire)
- Répertoire app: propriété de l'utilisateur `freightmind`
- Logs: accessibles uniquement à `freightmind` et `root`

### Firewall UFW
```bash
# Vérifier les règles UFW
sudo ufw status

# Ports ouverts: 22 (SSH), 80 (HTTP), 443 (HTTPS)
```

### Sauvegarde automatique
```bash
# Configurer une crontab pour les sauvegardes quotidiennes
echo "0 2 * * * /usr/local/bin/freightmind-backup" | sudo crontab -
```

---

## Résumé des erreurs à corriger

Basé sur vos captures d'écran:

1. **Erreur de paiement Stripe**: Variables `STRIPE_SECRET_KEY` et `STRIPE_PUBLISHABLE_KEY` manquantes
2. **Erreurs "Oops! Something went wrong"**: Problèmes de configuration des APIs (Google Maps, Anthropic)
3. **Configuration du serveur**: Nginx et certificats SSL requis

Une fois ces étapes complétées, votre application FreightMind sera entièrement fonctionnelle sur votre instance EC2.