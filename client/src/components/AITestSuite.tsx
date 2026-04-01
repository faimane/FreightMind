import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import {
  Play,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  Brain,
  Cloud,
  Mountain,
  Anchor,
  Shield,
  AlertTriangle,
  Info,
  TrendingUp,
  Zap
} from 'lucide-react';

interface TestResult {
  testId: string;
  passed: boolean;
  issues: string[];
  performance: {
    executionTime: number;
    memoryUsage?: number;
  };
  data: any;
}

interface TestSummary {
  totalTests: number;
  passed: number;
  failed: number;
  categories: Record<string, { passed: number; total: number }>;
}

interface TestReport {
  summary: TestSummary;
  results: TestResult[];
  recommendations: string[];
}

export function AITestSuite() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isRunning, setIsRunning] = useState(false);

  // Get test suite status
  const { data: testStatus } = useQuery<any>({
    queryKey: ['/api/tests/ai-recommendations/status'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get test documentation
  const { data: testDocs } = useQuery<any>({
    queryKey: ['/api/tests/ai-recommendations/documentation'],
    staleTime: 60 * 60 * 1000, // 1 hour
  });

  // Run test suite mutation
  const runTestsMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/tests/ai-recommendations'),
    onMutate: () => {
      setIsRunning(true);
    },
    onSuccess: (response) => {
      setIsRunning(false);
      const report = response.data as TestReport;
      
      if (report.summary.failed === 0) {
        toast({
          title: "All Tests Passed! ✅",
          description: `${report.summary.passed}/${report.summary.totalTests} tests completed successfully`,
        });
      } else {
        toast({
          title: "Some Tests Failed ⚠️",
          description: `${report.summary.passed}/${report.summary.totalTests} tests passed. Check results for details.`,
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      setIsRunning(false);
      toast({
        title: "Test Suite Failed",
        description: "Unable to run the test suite. Please try again.",
        variant: "destructive",
      });
    }
  });

  const testReport = runTestsMutation.data?.data as TestReport | undefined;

  const getCategoryIcon = (category: string) => {
    const icons = {
      multimodal: <Activity className="h-4 w-4" />,
      weather: <Cloud className="h-4 w-4" />,
      elevation: <Mountain className="h-4 w-4" />,
      port: <Anchor className="h-4 w-4" />,
      validation: <Shield className="h-4 w-4" />
    };
    return icons[category as keyof typeof icons] || <Brain className="h-4 w-4" />;
  };

  const getCategoryColor = (category: string, passed: number, total: number) => {
    const successRate = passed / total;
    if (successRate === 1) return 'bg-green-500';
    if (successRate >= 0.8) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const formatExecutionTime = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Recommendation System Test Suite
            <Badge variant="default" className="ml-2">
              Comprehensive Validation
            </Badge>
          </CardTitle>
          <CardDescription>
            Validate AI recommendation accuracy across all transport modes and scenarios
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Test Suite Status */}
          {testStatus?.data && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Info className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-900">Test Suite Available</span>
              </div>
              <p className="text-sm text-blue-700 mb-2">
                {testStatus.data.description}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="font-medium">Total Tests:</span> {testStatus.data.totalTestCases}
                </div>
                <div>
                  <span className="font-medium">Categories:</span> {testStatus.data.testCategories.length}
                </div>
                <div>
                  <span className="font-medium">Execution Time:</span> {testStatus.data.averageExecutionTime}
                </div>
                <div>
                  <span className="font-medium">Status:</span> 
                  <Badge variant="default" className="ml-1">Ready</Badge>
                </div>
              </div>
            </div>
          )}

          {/* Run Tests Button */}
          <div className="flex justify-center mb-6">
            <Button
              onClick={() => runTestsMutation.mutate()}
              disabled={isRunning}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isRunning ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Full Test Suite
                </>
              )}
            </Button>
          </div>

          {/* Test Progress */}
          {isRunning && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                <span className="font-medium">Running comprehensive AI validation tests...</span>
              </div>
              <Progress value={undefined} className="h-2" />
              <p className="text-sm text-gray-600 mt-2">
                Testing multimodal optimization, weather integration, elevation analysis, port validation, and API services...
              </p>
            </div>
          )}

          {/* Test Results */}
          {testReport && (
            <Tabs defaultValue="summary" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="categories">Categories</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
              </TabsList>

              <TabsContent value="summary" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold text-green-600">
                        {testReport.summary.passed}
                      </div>
                      <p className="text-sm text-gray-600">Tests Passed</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold text-red-600">
                        {testReport.summary.failed}
                      </div>
                      <p className="text-sm text-gray-600">Tests Failed</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold text-blue-600">
                        {testReport.summary.totalTests}
                      </div>
                      <p className="text-sm text-gray-600">Total Tests</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold text-purple-600">
                        {Math.round((testReport.summary.passed / testReport.summary.totalTests) * 100)}%
                      </div>
                      <p className="text-sm text-gray-600">Success Rate</p>
                    </CardContent>
                  </Card>
                </div>

                {testReport.summary.failed > 0 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {testReport.summary.failed} test(s) failed. Check the details and recommendations tabs for specific issues and remediation steps.
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>

              <TabsContent value="categories" className="space-y-4">
                <div className="grid gap-4">
                  {Object.entries(testReport.summary.categories).map(([category, stats]) => (
                    <Card key={category}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getCategoryIcon(category)}
                            <span className="font-medium capitalize">{category}</span>
                            {testDocs?.data?.categories?.[category] && (
                              <Badge variant="default" className="text-xs">
                                {testDocs?.data?.categories?.[category]?.testCases} tests
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                              {stats.passed}/{stats.total}
                            </span>
                            <div className={`w-3 h-3 rounded-full ${getCategoryColor(category, stats.passed, stats.total)}`} />
                          </div>
                        </div>
                        <div className="mt-2">
                          <Progress 
                            value={(stats.passed / stats.total) * 100} 
                            className="h-2"
                          />
                        </div>
                        {testDocs?.data?.categories?.[category] && (
                          <p className="text-sm text-gray-600 mt-2">
                            {testDocs.data.categories[category].description}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="details" className="space-y-4">
                <div className="space-y-3">
                  {testReport.results.map((result) => (
                    <Card key={result.testId} className={result.passed ? 'border-green-200' : 'border-red-200'}>
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {result.passed ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                            <span className="font-medium">{result.testId}</span>
                            <Badge variant={result.passed ? 'default' : 'warning'}>
                              {result.passed ? 'PASS' : 'FAIL'}
                            </Badge>
                          </div>
                          <span className="text-sm text-gray-600">
                            {formatExecutionTime(result.performance.executionTime)}
                          </span>
                        </div>
                        
                        {result.issues.length > 0 && (
                          <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded">
                            <h4 className="text-sm font-medium text-red-800 mb-1">Issues:</h4>
                            <ul className="text-sm text-red-700 space-y-1">
                              {result.issues.map((issue, idx) => (
                                <li key={idx} className="flex items-start gap-1">
                                  <span className="text-red-500 mt-1">•</span>
                                  {issue}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="recommendations" className="space-y-4">
                {testReport.recommendations.length > 0 ? (
                  <div className="space-y-3">
                    {testReport.recommendations.map((recommendation, idx) => (
                      <Alert key={idx}>
                        <TrendingUp className="h-4 w-4" />
                        <AlertDescription>{recommendation}</AlertDescription>
                      </Alert>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Excellent! All AI recommendation systems are functioning correctly. No issues detected.
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}