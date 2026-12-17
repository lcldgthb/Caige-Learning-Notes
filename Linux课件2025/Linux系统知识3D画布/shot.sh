#!/usr/bin/env bash
# 用法: ./shot.sh <输出名> [附加查询串，如 "select=fork"]
OUT="shots/$1.png"
Q="$2"
BASE="D:/caige_PersonalKnowledgeBase/规划/01_规划/C++学习路线/课件以及老师的代码/Linux课件2025/Linux系统知识3D画布"
URL=$(node -e "console.log('file:///' + encodeURI('$BASE/dist/Linux系统编程3D画布.html') + (process.argv[1] ? '?' + process.argv[1] : ''))" "$Q")
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --enable-unsafe-swiftshader --hide-scrollbars --window-size=1600,1000 --virtual-time-budget=9000 --screenshot="$BASE/$OUT" "$URL" >/dev/null 2>&1
ls -la "$BASE/$OUT"
