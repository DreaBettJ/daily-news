@echo off
REM 每日时间管理提醒 - 定时任务安装脚本
REM 每天 18:00 发送邮件提醒当日任务安排

set "SCRIPT_PATH=%~dp0time-schedule.js"
set "PYTHON_PATH=python"

echo.
echo 📅 每日时间管理提醒 - 定时任务安装
echo ===========================================
echo.

REM 创建定时任务（每天 18:00 运行）
schtasks /create ^
  /tn "Daily Time Schedule" ^
  /tr "%PYTHON_PATH% %SCRIPT_PATH%" ^
  /sc daily ^
  /st 18:00 ^
  /rl HIGHEST ^
  /f

if %errorlevel% equ 0 (
  echo ✅ 定时任务创建成功！
  echo.
  echo 任务详情:
  echo   - 任务名称: Daily Time Schedule
  echo   - 运行时间: 每天 18:00
  echo   - 触发动作: 发送邮件提醒当日任务
  echo.
  echo 收件箱: 2293785363@qq.com
) else (
  echo ❌ 任务创建失败
)

echo.
echo 使用说明:
echo   - 修改任务: schtasks /change /tn "Daily Time Schedule" /st 19:00
echo   - 删除任务: schtasks /delete /tn "Daily Time Schedule" /f
echo   - 立即运行: schtasks /run /tn "Daily Time Schedule"
echo.
pause
