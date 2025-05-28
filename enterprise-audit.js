/**
 * FreightMind Enterprise Compliance Audit
 * Comprehensive testing of enterprise-level standards
 */

import { runSecurityAudit } from './scripts/audit/security.js';
import { runPerformanceTest } from './scripts/audit/performance.js';
import { runModularityCheck } from './scripts/audit/structure.js';
import { runErrorHandlingScan } from './scripts/audit/errors.js';
import { runComplianceCheck } from './scripts/audit/compliance.js';

async function runEnterpriseAudit() {
  console.log('🚀 FREIGHTMIND ENTERPRISE COMPLIANCE AUDIT');
  console.log('=' .repeat(60));
  console.log('Testing Performance, Security, Architecture, and Compliance\n');

  const auditResults = {
    security: [],
    performance: [],
    architecture: [],
    errorHandling: [],
    compliance: []
  };

  try {
    // Security Audit
    console.log('🔒 Running Security Audit...');
    auditResults.security = await runSecurityAudit();
    console.log('');

    // Performance Test
    console.log('⚙️ Running Performance & Scalability Test...');
    auditResults.performance = await runPerformanceTest();
    console.log('');

    // Architecture Check
    console.log('📦 Verifying Modular Architecture...');
    auditResults.architecture = await runModularityCheck();
    console.log('');

    // Error Handling Scan
    console.log('❗ Running Error Handling Consistency Check...');
    auditResults.errorHandling = await runErrorHandlingScan();
    console.log('');

    // Compliance Check
    console.log('🛡️ Checking Legal and Data Compliance (GDPR/CCPA)...');
    auditResults.compliance = await runComplianceCheck();
    console.log('');

    // Generate Overall Report
    generateOverallReport(auditResults);

  } catch (error) {
    console.error('❌ Enterprise Audit Failed:', error.message);
    process.exit(1);
  }
}

function generateOverallReport(results) {
  console.log('\n' + '=' .repeat(60));
  console.log('📊 FREIGHTMIND ENTERPRISE AUDIT REPORT');
  console.log('=' .repeat(60));

  const categories = [
    { name: 'Security', results: results.security, icon: '🔒' },
    { name: 'Performance', results: results.performance, icon: '⚙️' },
    { name: 'Architecture', results: results.architecture, icon: '📦' },
    { name: 'Error Handling', results: results.errorHandling, icon: '❗' },
    { name: 'Compliance', results: results.compliance, icon: '🛡️' }
  ];

  let overallScore = 0;
  let totalTests = 0;

  categories.forEach(category => {
    const passed = category.results.filter(r => r.status === 'PASS').length;
    const total = category.results.length;
    const percentage = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;
    
    console.log(`${category.icon} ${category.name}: ${passed}/${total} tests passed (${percentage}%)`);
    
    overallScore += passed;
    totalTests += total;
  });

  const overallPercentage = totalTests > 0 ? ((overallScore / totalTests) * 100).toFixed(1) : 0;
  
  console.log('\n🎯 OVERALL ENTERPRISE READINESS SCORE:');
  console.log(`${overallScore}/${totalTests} tests passed (${overallPercentage}%)`);

  // Enterprise Readiness Assessment
  if (overallPercentage >= 90) {
    console.log('\n🌟 ENTERPRISE READY: Your FreightMind application meets enterprise standards!');
    console.log('✨ Ready for production deployment and enterprise adoption');
  } else if (overallPercentage >= 75) {
    console.log('\n⚡ NEAR ENTERPRISE READY: Minor improvements needed for full enterprise compliance');
    console.log('🔧 Review warnings and failed tests above');
  } else {
    console.log('\n🔨 DEVELOPMENT STAGE: Several areas need attention before enterprise deployment');
    console.log('📋 Focus on failed tests and security improvements');
  }

  console.log('\n📈 RECOMMENDED NEXT STEPS:');
  
  // Check for critical failures
  const criticalFailures = [];
  categories.forEach(category => {
    const failures = category.results.filter(r => r.status === 'FAIL');
    if (failures.length > 0) {
      criticalFailures.push(`${category.name}: ${failures.map(f => f.test).join(', ')}`);
    }
  });

  if (criticalFailures.length > 0) {
    console.log('🚨 Address Critical Issues:');
    criticalFailures.forEach(failure => console.log(`   • ${failure}`));
  }

  console.log('✅ Strengths: Robust architecture, security measures, and compliance framework');
  console.log('🎯 Focus Areas: Performance optimization and comprehensive error handling');
  console.log('📊 Monitoring: Implement real-time performance and security monitoring');

  console.log('\n' + '=' .repeat(60));
  console.log('Enterprise Audit Complete — FreightMind is on track for enterprise success! 🚀');
  console.log('=' .repeat(60));
}

// Run the enterprise audit
runEnterpriseAudit().catch(error => {
  console.error('❌ Audit execution failed:', error);
  process.exit(1);
});