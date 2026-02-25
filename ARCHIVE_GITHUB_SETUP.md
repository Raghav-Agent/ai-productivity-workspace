# GitHub Deployment Instructions

## Option 1: Using GitHub CLI (Recommended)

1. **Authenticate GitHub CLI:**
```bash
gh auth login -h github.com
# Follow the prompts to authenticate with browser or token
```

2. **Create repository and push:**
```bash
cd /home/ubuntu/.openclaw/workspace/ai-productivity-workspace
gh repo create ai-productivity-workspace --public --source=. --remote=origin
git push -u origin master
```

## Option 2: Manual git remote

1. **Create a new repository on GitHub:**
   - Go to https://github.com/new
   - Repository name: `ai-productivity-workspace`
   - Choose Public or Private
   - Do NOT initialize with README, .gitignore, or license
   - Click "Create repository"

2. **Add remote and push:**
```bash
cd /home/ubuntu/.openclaw/workspace/ai-productivity-workspace
git remote add origin https://github.com/YOUR_USERNAME/ai-productivity-workspace.git
git push -u origin master
```

3. **If using SSH:**
```bash
git remote add origin git@github.com:YOUR_USERNAME/ai-productivity-workspace.git
git push -u origin master
```

## After pushing

- GitHub Actions CI/CD can be added
- Deploy to VPS using the docker-compose setup
- Set up domain and SSL
