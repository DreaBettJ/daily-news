# 央视新闻每日汇总

## 使用方法

1. 安装依赖：
```bash
pip install requests beautifulsoup4
```

2. 运行脚本：
```bash
python cctv-news.py
```

3. 报告将保存在 `report.md`，并发送到你的邮箱

## 定时任务（Windows）

创建计划任务，每天早上9点运行：

```bash
# Windows PowerShell
schtasks /create /tn "Daily News" /tr "python C:\path\to\cctv-news.py" /sc daily /st 09:00
```

## 依赖

- requests
- beautifulsoup4
