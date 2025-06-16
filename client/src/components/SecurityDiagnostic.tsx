import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, Shield, AlertTriangle, CheckCircle, XCircle, Globe, Lock } from 'lucide-react';

interface SecurityDiagnosticData {
  connection: {
    protocol: string;
    host: string;
    isSecure: boolean;
    forwarded?: string;
    finalProtocol: string;
    fullUrl: string;
    realIp: string;
  };
  proxy: Record<string, string>;
  session: {
    store: string;
    sessionExists: boolean;
    sessionId: string;
    cookieSettings: Record<string, any>;
  };
  headers: Record<string, string>;
  oauth: {
    googleClientId: boolean;
    googleClientSecret: boolean;
    configuredRedirectUri?: string;
    computedRedirectUri: string;
    domainSecure: boolean;
    protocolMismatch?: boolean;
  };
  environment: {
    nodeEnv: string;
    trustProxy: string[];
    isReplit: boolean;
    replitDomain: string;
  };
  issues: string[];
  warnings: string[];
  recommendations: string[];
  timestamp: string;
}

export default function SecurityDiagnostic() {
  const [diagnosticData, setDiagnosticData] = useState<SecurityDiagnosticData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDiagnostic = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/security/diagnostic');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      setDiagnosticData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnostic();
  }, []);

  const getStatusIcon = (isSecure: boolean) => {
    return isSecure ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    );
  };

  const getSeverityColor = (type: 'issue' | 'warning' | 'recommendation') => {
    switch (type) {
      case 'issue': return 'destructive';
      case 'warning': return 'outline';
      case 'recommendation': return 'secondary';
      default: return 'outline';
    }
  };

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Erreur de diagnostic</AlertTitle>
        <AlertDescription>Impossible de charger le diagnostic de sécurité : {error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Diagnostic de Sécurité OAuth
          </h2>
          <p className="text-sm text-muted-foreground">
            Analyse complète de la configuration HTTPS et OAuth
          </p>
        </div>
        <Button onClick={fetchDiagnostic} disabled={loading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </Button>
      </div>

      {!diagnosticData ? (
        <div className="flex justify-center items-center h-32">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span className="ml-2">Chargement du diagnostic...</span>
        </div>
      ) : (
        <div className="grid gap-6">
          {/* Issues critiques */}
          {diagnosticData.issues.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Problèmes critiques détectés</AlertTitle>
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  {diagnosticData.issues.map((issue, index) => (
                    <li key={index}>{issue}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Configuration de connexion */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Configuration de connexion
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium">Protocole</label>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(diagnosticData.connection.isSecure)}
                    <code className="text-sm">{diagnosticData.connection.protocol}</code>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Protocole final</label>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(diagnosticData.connection.finalProtocol === 'https')}
                    <code className="text-sm">{diagnosticData.connection.finalProtocol}</code>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Hôte</label>
                  <code className="text-sm">{diagnosticData.connection.host}</code>
                </div>
                <div>
                  <label className="text-sm font-medium">IP réelle</label>
                  <code className="text-sm">{diagnosticData.connection.realIp}</code>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <label className="text-sm font-medium">URL complète</label>
                <div className="flex items-center gap-2 mt-1">
                  {getStatusIcon(diagnosticData.connection.fullUrl.startsWith('https'))}
                  <code className="text-sm bg-muted px-2 py-1 rounded">
                    {diagnosticData.connection.fullUrl}
                  </code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configuration OAuth */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Configuration OAuth Google
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Client ID configuré</label>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(diagnosticData.oauth.googleClientId)}
                    <Badge variant={diagnosticData.oauth.googleClientId ? 'default' : 'destructive'}>
                      {diagnosticData.oauth.googleClientId ? 'Configuré' : 'Manquant'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Client Secret configuré</label>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(diagnosticData.oauth.googleClientSecret)}
                    <Badge variant={diagnosticData.oauth.googleClientSecret ? 'default' : 'destructive'}>
                      {diagnosticData.oauth.googleClientSecret ? 'Configuré' : 'Manquant'}
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-sm font-medium">URI de redirection calculée</label>
                <div className="flex items-center gap-2 mt-1">
                  {getStatusIcon(diagnosticData.oauth.computedRedirectUri.startsWith('https'))}
                  <code className="text-sm bg-muted px-2 py-1 rounded flex-1">
                    {diagnosticData.oauth.computedRedirectUri}
                  </code>
                </div>
              </div>

              {diagnosticData.oauth.configuredRedirectUri && (
                <div>
                  <label className="text-sm font-medium">URI de redirection configurée</label>
                  <div className="flex items-center gap-2 mt-1">
                    {getStatusIcon(diagnosticData.oauth.configuredRedirectUri.startsWith('https'))}
                    <code className="text-sm bg-muted px-2 py-1 rounded flex-1">
                      {diagnosticData.oauth.configuredRedirectUri}
                    </code>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium">Domaine sécurisé</label>
                <div className="flex items-center gap-2">
                  {getStatusIcon(diagnosticData.oauth.domainSecure)}
                  <Badge variant={diagnosticData.oauth.domainSecure ? 'default' : 'destructive'}>
                    {diagnosticData.oauth.domainSecure ? 'Sécurisé (HTTPS)' : 'Non sécurisé (HTTP)'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Environnement */}
          <Card>
            <CardHeader>
              <CardTitle>Environnement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium">Mode</label>
                  <Badge variant="outline">{diagnosticData.environment.nodeEnv}</Badge>
                </div>
                <div>
                  <label className="text-sm font-medium">Replit</label>
                  <Badge variant={diagnosticData.environment.isReplit ? 'default' : 'outline'}>
                    {diagnosticData.environment.isReplit ? 'Oui' : 'Non'}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium">Trust Proxy</label>
                  <code className="text-xs">{JSON.stringify(diagnosticData.environment.trustProxy)}</code>
                </div>
                <div>
                  <label className="text-sm font-medium">Domaine Replit</label>
                  <code className="text-xs break-all">{diagnosticData.environment.replitDomain}</code>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Avertissements et recommandations */}
          {(diagnosticData.warnings.length > 0 || diagnosticData.recommendations.length > 0) && (
            <div className="space-y-4">
              {diagnosticData.warnings.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Avertissements</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      {diagnosticData.warnings.map((warning, index) => (
                        <li key={index}>{warning}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {diagnosticData.recommendations.length > 0 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Recommandations</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1 mt-2">
                      {diagnosticData.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Timestamp */}
          <div className="text-xs text-muted-foreground text-center">
            Dernière mise à jour : {new Date(diagnosticData.timestamp).toLocaleString('fr-FR')}
          </div>
        </div>
      )}
    </div>
  );
}