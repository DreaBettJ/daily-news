#!/usr/bin/env python3
"""
央视新闻每日汇总
自动抓取科技新闻 -> 汇总 -> 邮件发送
"""

import requests
from bs4 import BeautifulSoup
from datetime import datetime
import json
import sys
import os
from pathlib import Path

# 尝试导入邮件模块
try:
    sys.path.insert(0, str(Path(__file__).parent / ".." / "skills" / "mailer" / "scripts"))
    import send_email
    EMAIL_MODULE = True
except:
    EMAIL_MODULE = False

# 配置
CCTV_NEWS_URL = "https://news.cctv.com/tech/mobile/"
OUTPUT_FILE = Path(__file__).parent / "report.md"
RECENT_DAYS = 1  # 只抓取最近1天的新闻


def fetch_news():
    """抓取央视科技新闻"""
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        response = requests.get(CCTV_NEWS_URL, headers=headers, timeout=10)
        response.encoding = 'utf-8'
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        news_list = []
        
        # 查找新闻链接
        for link in soup.find_all('a', href=True):
            href = link.get('href')
            text = link.get_text(strip=True)
            
            # 筛选新闻链接（包含 /2026/ 的）
            if href and '/2026/' in href and text and len(text) > 10:
                if href.startswith('/'):
                    href = "https://news.cctv.com" + href
                
                # 避免重复
                if not any(n['url'] == href for n in news_list):
                    news_list.append({
                        'title': text[:100],  # 限制标题长度
                        'url': href
                    })
        
        return news_list[:10]  # 最多返回10条
        
    except Exception as e:
        print(f"抓取失败: {e}")
        return []


def fetch_news_detail(url):
    """获取新闻详情"""
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.encoding = 'utf-8'
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 获取正文内容
        content = ""
        for p in soup.find_all('p')[:5]:  # 取前5段
            text = p.get_text(strip=True)
            if len(text) > 50:
                content += text + "\n\n"
        
        return content[:500] if content else "点击链接查看详情"
        
    except:
        return "点击链接查看详情"


def generate_report(news_list):
    """生成新闻汇总报告"""
    today = datetime.now().strftime("%Y年%m月%d日")
    
    report = f"""# 央视新闻每日汇总 - {today}

## 科技新闻摘要

共抓取 {len(news_list)} 条新闻

---

"""
    
    if not news_list:
        report += "今日暂无科技新闻更新\n"
    else:
        for i, news in enumerate(news_list, 1):
            detail = fetch_news_detail(news['url'])
            report += f"""### {i}. {news['title']}

{detail}

[阅读原文]({news['url']})

---

"""
    
    report += f"""
---
*报告生成时间: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}*
*数据来源: 央视网科技新闻*
"""
    
    return report


def main():
    """主函数"""
    print(f"[{datetime.now()}] 开始抓取央视新闻...")
    
    # 抓取新闻
    news_list = fetch_news()
    
    if not news_list:
        print("未找到新闻")
        return
    
    # 生成报告
    report = generate_report(news_list)
    
    # 保存报告
    import os
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(report)
    
    print(f"报告已保存: {OUTPUT_FILE}")
    
    # 发送邮件
    today = datetime.now().strftime("%Y年%m月%d日")
    subject = f"央视新闻每日汇总 - {today}"
    
    if EMAIL_MODULE:
        try:
            text_report = report.replace('# ', '').replace('## ', '').replace('### ', '- ')
            send_email.sendEmail(subject, text_report)
            print("邮件已发送!")
        except Exception as e:
            print(f"邮件发送失败: {e}")
            print("请检查 SMTP 配置")
    else:
        print("邮件模块未加载，将保存报告到本地")
        print(f"报告位置: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()
