@echo off
echo ========================================================
echo   AI Smart Mock Interview Platform - GitHub Setup Script
echo ========================================================

git init
git add .
git commit -m "feat: Upgraded AI Smart Mock Interview Platform with LLM Function Calling, Prompt Engineering & Service Layer"

echo.
echo ========================================================
echo Git repository initialized and initial commit created!
echo To push to your GitHub repository:
echo   1. Create a new repository on https://github.com/new
echo   2. Run the following commands in this folder:
echo      git remote add origin https://github.com/YOUR_USERNAME/ai-smart-mock-interview.git
echo      git branch -M main
echo      git push -u origin main
echo ========================================================
pause
