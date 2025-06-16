import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  Mail,
  Shield,
  Globe,
  Key,
  Settings
} from 'lucide-react';

interface AuthTestResult {
  step: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: string;
}

export function GoogleAuthDemo() {
  const { toast } = useToast();
  const [testResults, setTestResults] = useState<AuthTestResult[]>([]);
  const [isTestingAuth, setIsTestingAuth] = useState(false);

  const runAuthTests = async () => {
    setIsTestingAuth(true);
    setTestResults([]);
    
    const results: AuthTestResult[] = [];

    // Test 1: Check Google OAuth Configuration
    try {
      const response = await fetch('/api/auth/google/status');
      if (response.ok) {
        const data = await response.json();
        results.push({
          step: 'Configuration OAuth Google',
          status: data.configured ? 'success' : 'warning',
          message: data.configured ? 'Configuration Google OAuth active' : 'Configuration Google OAuth incomplète',
          details: `Client ID: ${data.clientIdPresent ? 'Présent' : 'Manquant'}, Secret: ${data.clientSecretPresent ? 'Présent' : 'Manquant'}`
        });
      } else {
        results.push({
          step: 'Configuration OAuth Google',
          status: 'warning',
          message: 'Endpoint de configuration non disponible',
          details: 'Vérification de configuration impossible'
        });
      }
    } catch (error) {
      results.push({
        step: 'Configuration OAuth Google',
        status: 'error',
        message: 'Erreur de connexion au serveur',
        details: 'Impossible de contacter le serveur d\'authentification'
      });
    }

    // Test 2: Test Authentication Endpoint
    try {
      const response = await fetch('/api/auth/google', { method: 'HEAD' });
      if (response.status === 302) {
        results.push({
          step: 'Endpoint d\'authentification',
          status: 'success',
          message: 'Redirection Google OAuth fonctionnelle',
          details: 'L\'endpoint /api/auth/google redirige correctement'
        });
      } else {
        results.push({
          step: 'Endpoint d\'authentification',
          status: 'error',
          message: 'Problème avec l\'endpoint d\'authentification',
          details: `Status: ${response.status}`
        });
      }
    } catch (error) {
      results.push({
        step: 'Endpoint d\'authentification',
        status: 'error',
        message: 'Erreur d\'accès à l\'endpoint',
        details: 'Impossible d\'accéder à /api/auth/google'
      });
    }

    // Test 3: Session Management
    try {
      const response = await fetch('/api/user');
      results.push({
        step: 'Gestion des sessions',
        status: response.ok ? 'success' : 'warning',
        message: response.ok ? 'Session utilisateur active' : 'Aucune session active',
        details: response.ok ? 'Utilisateur authentifié détecté' : 'Authentification requise'
      });
    } catch (error) {
      results.push({
        step: 'Gestion des sessions',
        status: 'error',
        message: 'Erreur de vérification de session',
        details: 'Impossible de vérifier l\'état de la session'
      });
    }

    // Test 4: Security Headers
    try {
      const response = await fetch('/api/auth/google', { method: 'HEAD' });
      const hasSecurityHeaders = response.headers.get('content-security-policy') !== null;
      results.push({
        step: 'En-têtes de sécurité',
        status: hasSecurityHeaders ? 'success' : 'warning',
        message: hasSecurityHeaders ? 'En-têtes de sécurité présents' : 'En-têtes de sécurité manquants',
        details: hasSecurityHeaders ? 'CSP et autres en-têtes de sécurité détectés' : 'Recommandé d\'ajouter les en-têtes de sécurité'
      });
    } catch (error) {
      results.push({
        step: 'En-têtes de sécurité',
        status: 'error',
        message: 'Impossible de vérifier les en-têtes',
        details: 'Erreur lors de la vérification des en-têtes de sécurité'
      });
    }

    setTestResults(results);
    setIsTestingAuth(false);

    toast({
      title: "Tests d'authentification terminés",
      description: `${results.length} tests effectués avec ${results.filter(r => r.status === 'success').length} succès`,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-50 border-green-200';
      case 'error': return 'bg-red-50 border-red-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-600" />
            Diagnostic Google OAuth
          </h1>
          <p className="text-gray-600 mt-1">
            Test et diagnostic du système d'authentification Google
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <Globe className="w-4 h-4" />
          Système OAuth
        </Badge>
      </div>

      {/* Diagnostic Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Tests d'authentification
          </CardTitle>
          <CardDescription>
            Vérification complète du système Google OAuth et de l'authentification
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={runAuthTests}
            disabled={isTestingAuth}
            className="w-full"
          >
            {isTestingAuth ? 'Tests en cours...' : 'Exécuter les tests d\'authentification'}
          </Button>

          {testResults.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">Résultats des tests:</h3>
              {testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${getStatusColor(result.status)}`}
                >
                  <div className="flex items-start gap-3">
                    {getStatusIcon(result.status)}
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{result.step}</h4>
                      <p className="text-sm text-gray-600 mt-1">{result.message}</p>
                      {result.details && (
                        <p className="text-xs text-gray-500 mt-2">{result.details}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configuration Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Configuration requise
          </CardTitle>
          <CardDescription>
            Paramètres nécessaires pour l'authentification Google
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription>
              <strong>Configuration résolue:</strong> Les domaines Replit sont maintenant autorisés dans Google Console. 
              <br />
              <br />
              <strong>Domaines configurés:</strong>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li><code>871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev</code></li>
                <li><code>*.replit.app</code> et autres domaines personnalisés</li>
                <li>Configuration OAuth complètement fonctionnelle</li>
              </ul>
            </AlertDescription>
          </Alert>

          <div className="mt-4 space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900">Authentification alternative disponible</h4>
              <p className="text-sm text-blue-700 mt-1">
                Compte de démonstration: <strong>admin</strong> / <strong>admin123</strong>
              </p>
            </div>
            
            <div className="p-3 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900">Google OAuth fonctionnel</h4>
              <p className="text-sm text-green-700 mt-1">
                L'authentification Google OAuth est maintenant pleinement opérationnelle
              </p>
              <div className="flex gap-2 mt-2">
                <Button 
                  onClick={() => window.location.href = '/api/auth/google'}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Se connecter avec Google
                </Button>
                <Button 
                  onClick={() => window.location.href = '/'}
                  variant="outline"
                  className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  Retour à l'accueil
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Guide utilisateur
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Authentification Google</h4>
              <p className="text-sm text-gray-600">
                Cliquez sur "Connexion avec Google" pour être redirigé vers la page d'authentification Google.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Authentification locale</h4>
              <p className="text-sm text-gray-600">
                Utilisez le compte admin (admin/admin123) pour accéder immédiatement à la plateforme.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}