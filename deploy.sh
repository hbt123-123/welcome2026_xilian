#!/bin/bash
# GitHub Pages Deployment Script

# Initialize git if not already initialized
if [ ! -d .git ]; then
  git init
  git config user.email "deploy@example.com"
  git config user.name "Auto Deploy"
fi

# Add all files
git add .

# Commit
git commit -m "Deploy heart photos website"

# Set up GitHub Pages (requires manual token setup)
# git branch -M main
# git remote add origin https://github.com/USER/REPO.git
# git push -u origin main
