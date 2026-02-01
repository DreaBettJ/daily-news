@echo off
REM 央视新闻每日汇总 - 定时任务安装脚本

REM 设置路径（请修改为你的实际路径）
set "SCRIPT_PATH=C:\path\to\daily-news\cctv-news.py"
set "PYTHON_PATH=python"

REM 创建定时任务（每天早上9点运行）
schtasks /create ^
  /tn "CCTV News Daily" ^
  /tr "%PYTHON_PATH% %SCRIPT_PATH%" ^
  /sc daily ^
  /st 09:00 ^
  /rl HIGHEST ^
  /f

echo 定时任务创建成功！
echo 任务名称: CCTV News Daily
echo 运行时间: 每天 09:00
echo 请修改脚本中的 SMTP 配置后再运行

pause
