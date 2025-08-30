import { Express } from "express";
import { aiTestSuite } from "../tests/ai-recommendation-tests";
import logger from "../services/logger";

export function registerTestRoutes(app: Express) {
  
  // Run AI recommendation system tests
  app.post("/api/tests/ai-recommendations", async (req, res) => {
    try {
      logger.info("Starting AI recommendation system test suite");
      
      const testReport = await aiTestSuite.runAllTests();
      
      logger.info("Test suite completed", {
        totalTests: testReport.summary.totalTests,
        passed: testReport.summary.passed,
        failed: testReport.summary.failed,
        successRate: Math.round(testReport.summary.passed / testReport.summary.totalTests * 100)
      });
      
      res.json({
        success: true,
        data: testReport,
        message: `Test suite completed: ${testReport.summary.passed}/${testReport.summary.totalTests} tests passed`
      });
      
    } catch (error) {
      logger.error("Error running AI recommendation tests", { error });
      res.status(500).json({
        success: false,
        error: "Failed to run AI recommendation tests",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get test suite status and configuration
  app.get("/api/tests/ai-recommendations/status", (req, res) => {
    try {
      const testSuiteInfo = {
        available: true,
        testCategories: ['multimodal', 'weather', 'elevation', 'port', 'validation'],
        totalTestCases: 12,
        description: "Comprehensive test suite for AI recommendation system accuracy",
        lastRun: null, // Would be stored in database in production
        averageExecutionTime: "30-60 seconds"
      };
      
      res.json({
        success: true,
        data: testSuiteInfo,
        message: "AI recommendation test suite is available"
      });
      
    } catch (error) {
      logger.error("Error getting test suite status", { error });
      res.status(500).json({
        success: false,
        error: "Failed to get test suite status"
      });
    }
  });

  // Get test documentation and expected outcomes
  app.get("/api/tests/ai-recommendations/documentation", (req, res) => {
    try {
      const documentation = {
        purpose: "Validate AI recommendation system accuracy after comprehensive fixes",
        categories: {
          multimodal: {
            description: "Tests multimodal transport optimization with fallback data",
            testCases: 3,
            criticalAreas: ["Route optimization", "Cargo-specific handling", "International shipping"]
          },
          weather: {
            description: "Tests weather integration with elevation and transport mode analysis",
            testCases: 2,
            criticalAreas: ["Elevation-aware weather", "Transport mode specific analysis", "Fallback handling"]
          },
          elevation: {
            description: "Tests elevation analysis with caching and error handling",
            testCases: 2,
            criticalAreas: ["Mountain route analysis", "Caching performance", "API quota handling"]
          },
          port: {
            description: "Tests port analysis validation and infrastructure checking",
            testCases: 3,
            criticalAreas: ["Port validation", "Cargo capability analysis", "Remote location handling"]
          },
          validation: {
            description: "Tests API key validation and system health monitoring",
            testCases: 2,
            criticalAreas: ["API key management", "Service health checks", "Fallback coverage"]
          }
        },
        successCriteria: {
          minimumPassRate: "80%",
          performanceRequirement: "All tests complete within 60 seconds",
          reliabilityRequirement: "Consistent results across multiple runs",
          fallbackRequirement: "All services provide fallback data when APIs unavailable"
        },
        usageInstructions: [
          "POST /api/tests/ai-recommendations to run full test suite",
          "Check logs for detailed test execution information",
          "Review recommendations for any failed tests",
          "Run tests after any AI system changes"
        ]
      };
      
      res.json({
        success: true,
        data: documentation,
        message: "Test suite documentation retrieved"
      });
      
    } catch (error) {
      logger.error("Error getting test documentation", { error });
      res.status(500).json({
        success: false,
        error: "Failed to get test documentation"
      });
    }
  });
}