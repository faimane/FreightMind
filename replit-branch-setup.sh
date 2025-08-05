#!/bin/bash

# FreightMind Branch Protection Setup Script
# This ensures all changes go to replit-agent branch and protects main branch

echo "🔧 Setting up FreightMind branch protection..."

# Ensure we're on replit-agent branch
git checkout replit-agent 2>/dev/null || {
    echo "Creating replit-agent branch..."
    git checkout -b replit-agent
}

# Set up git hooks to prevent accidental commits to main
mkdir -p .git/hooks

# Create pre-commit hook to prevent commits to main
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
branch="$(git rev-parse --abbrev-ref HEAD)"

if [[ "$branch" == "main" ]]; then
    echo "❌ Direct commits to main branch are not allowed!"
    echo "🔄 Please switch to replit-agent branch:"
    echo "   git checkout replit-agent"
    echo "   git add ."
    echo "   git commit -m 'Your commit message'"
    exit 1
fi

echo "✅ Committing to $branch branch"
EOF

chmod +x .git/hooks/pre-commit

# Create pre-push hook to prevent pushing to main
cat > .git/hooks/pre-push << 'EOF'
#!/bin/bash
protected_branch='main'
current_branch=$(git symbolic-ref HEAD | sed -e 's,.*/\(.*\),\1,')

if [ $protected_branch = $current_branch ]; then
    echo "❌ Direct push to main branch is not allowed!"
    echo "🔄 Please push to replit-agent branch instead:"
    echo "   git push origin replit-agent"
    exit 1
fi

echo "✅ Pushing to $current_branch branch"
EOF

chmod +x .git/hooks/pre-push

echo "✅ Branch protection setup complete!"
echo "📋 All changes will now be tracked in replit-agent branch"
echo "🔒 Main branch is protected from direct modifications"