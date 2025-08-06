# FreightMind Dependency Security Audit Report

## Critical Security Vulnerabilities Found

### High Severity Issues (14 total)

#### 1. lodash.pick - Prototype Pollution
- **Severity**: High
- **CVE**: GHSA-p6mc-m468-83gw
- **Impact**: Prototype pollution vulnerability
- **Fix**: Update via npm audit fix

#### 2. node-fetch - Security Headers Forwarding
- **Severity**: High  
- **CVE**: GHSA-r683-j2x4-v87g
- **Impact**: Forwards secure headers to untrusted sites
- **Affected**: html-pdf-node dependency chain
- **Fix**: Update node-fetch to >=2.6.7

#### 3. nth-check - ReDoS Vulnerability
- **Severity**: High
- **CVE**: GHSA-rp65-9cf3-cjxr
- **Impact**: Inefficient Regular Expression Complexity
- **Fix**: Update to >=2.0.1

#### 4. tar-fs - Path Traversal
- **Severity**: High
- **CVE**: GHSA-pq67-2wwv-3xjx, GHSA-8cj5-5rvv-wf4v
- **Impact**: Can extract outside specified directory
- **Fix**: Update tar-fs

#### 5. ws - DoS Vulnerability
- **Severity**: High
- **CVE**: GHSA-3h5v-q93c-6h6q
- **Impact**: DoS when handling requests with many HTTP headers
- **Fix**: Update ws to latest

#### 6. xlsx - Multiple Vulnerabilities
- **Severity**: High
- **CVE**: GHSA-4r6h-8v6p-xvw6, GHSA-5pgg-2g8v-p4x9
- **Impact**: Prototype Pollution + ReDoS
- **Fix**: No fix available - requires replacement

## Outdated Dependencies Analysis

### Critical Updates Needed

#### AI Services
- **@anthropic-ai/sdk**: 0.37.0 → 0.58.0 (21 versions behind)
- **openai**: 4.104.0 → 5.12.0 (major version upgrade)

#### React Ecosystem  
- **react**: 18.3.1 → 19.1.1 (major version upgrade)
- **react-dom**: 18.3.1 → 19.1.1 (major version upgrade)
- **@hookform/resolvers**: 3.10.0 → 5.2.1 (major version upgrade)

#### Build Tools
- **vite**: 5.4.19 → 7.0.6 (major version upgrade)
- **typescript**: 5.6.3 → 5.9.2
- **tailwindcss**: 3.4.17 → 4.1.11 (major version upgrade)

#### Framework Updates
- **express**: 4.21.2 → 5.1.0 (major version upgrade)
- **firebase**: 11.7.1 → 12.0.0 (major version upgrade)

## Recommended Actions

### Phase 1: Security Fixes (Critical)
1. Fix security vulnerabilities with safe updates
2. Replace xlsx library with secure alternative
3. Update html-pdf-node dependency chain

### Phase 2: Major Version Upgrades
1. Upgrade React 18 → 19 (requires testing)
2. Upgrade Express 4 → 5 (breaking changes)
3. Upgrade Vite 5 → 7 (build tool changes)
4. Upgrade TailwindCSS 3 → 4 (CSS changes)

### Phase 3: API Updates  
1. Update Anthropic SDK (new features)
2. Consider OpenAI SDK upgrade (major changes)
3. Update Firebase SDK (new auth features)

## Risk Assessment

### Immediate Action Required
- **Security vulnerabilities**: Must fix before production deployment
- **xlsx library**: Critical security risk, needs replacement

### Medium Priority
- **Major version upgrades**: Plan for testing period
- **API SDK updates**: New features but breaking changes possible

### Low Priority
- **Minor version updates**: Safe to update incrementally
- **Development dependencies**: Update during maintenance windows