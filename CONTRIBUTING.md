# Contributing to FreightMind

We welcome contributions to FreightMind! This document provides guidelines for contributing to the project.

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Git
- AWS CLI (for deployment)

### Development Setup
1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/yourusername/freightmind.git
   cd freightmind
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy environment file:
   ```bash
   cp .env.example .env
   ```
5. Set up database:
   ```bash
   npm run db:push
   npm run db:seed
   ```
6. Start development server:
   ```bash
   npm run dev
   ```

## Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow existing code formatting
- Use meaningful variable and function names
- Add comments for complex business logic
- Follow React hooks patterns for frontend
- Use Drizzle ORM for database operations

### Architecture Principles
- Keep business logic in the backend
- Use React Query for data fetching
- Implement proper error handling
- Follow RESTful API conventions
- Maintain separation of concerns

### Database Changes
- Use Drizzle schema migrations
- Update seed data if needed
- Test migrations thoroughly
- Document schema changes

## Contribution Process

### 1. Issue Creation
- Check existing issues before creating new ones
- Use issue templates for bugs and features
- Provide detailed descriptions and examples
- Add appropriate labels

### 2. Development
- Create feature branch from main:
  ```bash
  git checkout -b feature/your-feature-name
  ```
- Make focused, atomic commits
- Write descriptive commit messages
- Test your changes thoroughly

### 3. Testing
- Ensure all existing tests pass
- Add tests for new functionality
- Test manually in development environment
- Test deployment process if applicable

### 4. Pull Request
- Use the pull request template
- Provide clear description of changes
- Link to related issues
- Request appropriate reviewers
- Ensure CI/CD passes

## Areas for Contribution

### High Priority
- Mobile app enhancements
- Performance optimizations
- Additional language translations
- Advanced analytics features

### Medium Priority
- UI/UX improvements
- Additional payment providers
- Enhanced reporting features
- Integration with more carriers

### Low Priority
- Code refactoring
- Documentation improvements
- Testing enhancements
- Developer tooling

## Code Organization

### Frontend Structure
```
client/src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── lib/           # Utilities and config
├── hooks/         # Custom React hooks
└── types/         # TypeScript type definitions
```

### Backend Structure
```
server/
├── routes/        # API endpoints
├── middleware/    # Express middleware
├── services/      # Business logic services
├── utils/         # Utility functions
└── types/         # TypeScript types
```

### Database Structure
```
shared/
└── schema.ts      # Drizzle database schema

db/
├── migrations/    # Database migrations
└── seed.ts       # Seed data
```

## API Development

### Adding New Endpoints
1. Define route in `server/routes/`
2. Add middleware for authentication/validation
3. Implement business logic
4. Add proper error handling
5. Update API documentation

### Database Operations
- Use Drizzle ORM exclusively
- Validate input with Zod schemas
- Handle errors appropriately
- Use transactions for related operations

## Frontend Development

### Component Guidelines
- Use functional components with hooks
- Implement proper TypeScript types
- Handle loading and error states
- Follow accessibility guidelines
- Use Radix UI for complex components

### State Management
- Use React Query for server state
- Use React hooks for local state
- Avoid prop drilling with context when needed
- Keep state close to where it's used

## Deployment

### AWS Deployment
- Test infrastructure changes locally
- Update CloudFormation templates
- Test deployment scripts
- Document any new environment variables

### GitHub Actions
- Ensure all workflows pass
- Update workflows for new dependencies
- Test deployment automation
- Monitor build performance

## Documentation

### Code Documentation
- Document complex algorithms
- Explain business logic
- Document API changes
- Update README for new features

### User Documentation
- Update deployment guides
- Document new features
- Create troubleshooting guides
- Update API documentation

## Review Process

### Code Review Checklist
- [ ] Code follows style guidelines
- [ ] Changes are well-tested
- [ ] Documentation is updated
- [ ] No breaking changes without migration path
- [ ] Security considerations addressed
- [ ] Performance impact considered

### Security Considerations
- Validate all user input
- Use parameterized queries
- Implement proper authentication
- Handle sensitive data appropriately
- Follow OWASP guidelines

## Community Guidelines

### Communication
- Be respectful and constructive
- Focus on technical merit
- Help newcomers learn
- Share knowledge and best practices

### Issue Tracking
- Keep discussions on-topic
- Provide clear reproduction steps
- Update issues with progress
- Close resolved issues promptly

## Getting Help

### Resources
- Check existing documentation
- Search closed issues and PRs
- Review code comments and examples
- Test in development environment

### Support Channels
- GitHub Issues for bugs and features
- GitHub Discussions for questions
- Pull Request reviews for code feedback

## Recognition

Contributors will be recognized in:
- README contributor section
- Release notes for significant contributions
- GitHub contributor statistics

Thank you for contributing to FreightMind! Your efforts help improve logistics management for users worldwide.