#!/usr/bin/env node
/**
 * 每日新闻汇总 - 多分类多日期版本
 * 抓取央视多个分类新闻 -> 生成摘要 -> 发送邮件
 */

const nodemailer = require('nodemailer');
const https = require('https');

// SMTP 配置（硬编码）
const smtpConfig = {
  host: 'smtp.qq.com',
  port: 465,
  user: '2293785363@qq.com',
  pass: 'zbufdijwimesdjdi'
};

const TARGET_EMAIL = '2293785363@qq.com';

// 新闻来源配置
const SOURCES = [
  { name: '科技', url: 'https://news.cctv.com/tech/mobile/' },
  { name: '财经', url: 'https://jingji.cctv.com/m/index.shtml' },
  { name: '国内', url: 'https://news.cctv.com/china/mobile/' },
  { name: '国际', url: 'https://news.cctv.com/world/mobile/' },
  { name: '社会', url: 'https://news.cctv.com/society/mobile/' }
];

// 抓取网页内容
function fetch(url) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timeout')), 10000);
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        clearTimeout(timeout);
        resolve(data);
      });
    }).on('error', (e) => {
      clearTimeout(timeout);
      reject(e);
    });
  });
}

// 解析新闻
function parseNews(html) {
  const news = [];
  const seen = new Set();
  
  // 匹配轮播图中的新闻
  const slideRegex = /href="(https:\/\/news\.cctv\.com\/2026[^"]+)"[^>]*>[\s\S]*?class="text"[^>]*><p>([^<]+)<\/p>/gi;
  let match;
  
  while ((match = slideRegex.exec(html)) !== null) {
    const url = match[1].split('?')[0];
    const title = match[2].trim();
    
    if (title.length > 5 && !seen.has(url)) {
      seen.add(url);
      news.push({ title, url, date: new Date().toLocaleDateString('zh-CN') });
    }
  }
  
  // 备用匹配方法
  if (news.length === 0) {
    const altRegex = /href="(https:\/\/news\.cctv\.com\/2026[^"]+)"[^>]*>([\s\S]{0,300})/gi;
    while ((match = altRegex.exec(html)) !== null) {
      const url = match[1].split('?')[0];
      if (seen.has(url)) continue;
      
      // 提取标题
      const context = match[2].replace(/<[^>]+>/g, ' ').trim();
      const titleMatch = context.match(/([^\s]{10,60}[^。！？\n]{0,30}[。！？])/);
      const title = titleMatch ? titleMatch[0].trim() : context.substring(0, 60).trim();
      
      if (title.length > 10) {
        seen.add(url);
        news.push({ title, url, date: new Date().toLocaleDateString('zh-CN') });
      }
    }
  }
  
  return news;
}

// 获取新闻详情
async function fetchNewsDetail(url) {
  try {
    const data = await fetch(url);
    
    // 提取正文段落
    const paragraphs = [];
    const pRegex = /<p[^>]*>([^<]+)<\/p>/gi;
    let match;
    
    while ((match = pRegex.exec(data)) !== null) {
      const text = match[1].trim().replace(/&[a-z]+;/g, '');
      if (text.length > 30 && !text.includes('记者') && !text.includes('央视网')) {
        paragraphs.push(text);
      }
    }
    
    return paragraphs.slice(0, 4).join('\n\n').substring(0, 500);
  } catch (error) {
    return "获取详情失败";
  }
}

// 生成报告
async function generateReport(allNews) {
  const today = new Date().toLocaleDateString('zh-CN', { 
    year: 'numeric', month: 'long', day: 'numeric' 
  });
  
  let report = `# 📰 央视新闻每日汇总 - ${today}\n\n`;
  report += `共抓取 **${allNews.length}** 条新闻（来源：${SOURCES.map(s => s.name).join('、')}）\n\n`;
  report += `---\n\n`;
  
  // 按来源分组显示
  const grouped = {};
  allNews.forEach(item => {
    if (!grouped[item.source]) grouped[item.source] = [];
    grouped[item.source].push(item);
  });
  
  for (const [source, news] of Object.entries(grouped)) {
    report += `## 📺 ${source} 新闻\n\n`;
    
    for (let i = 0; i < Math.min(news.length, 5); i++) {
      const item = news[i];
      report += `### ${i + 1}. ${item.title}\n\n`;
      
      // 获取详情
      const detail = await fetchNewsDetail(item.url);
      if (detail && detail.length > 50) {
        report += `📝 ${detail}...\n\n`;
      }
      
      report += `🔗 [原文链接](${item.url})\n\n`;
    }
    report += `---\n\n`;
  }
  
  report += `\n---\n`;
  report += `*数据来源: 央视网*\n`;
  report += `*生成时间: ${new Date().toLocaleString('zh-CN')}*\n`;
  report += `*共 ${SOURCES.length} 个分类*\n`;
  
  return report;
}

async function main() {
  console.log('📰 开始抓取央视新闻（多分类）...\n');
  
  try {
    const allNews = [];
    
    // 并行抓取所有来源
    console.log(`抓取 ${SOURCES.length} 个新闻频道...`);
    
    const results = await Promise.allSettled(
      SOURCES.map(async (source) => {
        try {
          console.log(`  📡 ${source.name}...`);
          const html = await fetch(source.url);
          const news = parseNews(html);
          return { source: source.name, news };
        } catch (error) {
          console.log(`  ❌ ${source.name} 失败: ${error.message}`);
          return { source: source.name, news: [] };
        }
      })
    );
    
    // 合并结果
    results.forEach(result => {
      if (result.status === 'fulfilled' && result.value.news.length > 0) {
        result.value.news.forEach(item => {
          item.source = result.value.source;
          allNews.push(item);
        });
        console.log(`  ✅ ${result.value.source}: ${result.value.news.length} 条`);
      }
    });
    
    console.log(`\n✅ 共抓取到 ${allNews.length} 条新闻\n`);
    
    if (allNews.length === 0) {
      console.log('❌ 未找到新闻');
      return;
    }
    
    // 生成报告
    console.log('📄 生成报告...');
    const report = await generateReport(allNews);
    
    // 发送邮件
    console.log('📧 发送邮件中...\n');
    
    const transporter = nodemailer.createTransport({
      host: smtpConfig.host,
      port: smtpConfig.port,
      secure: true,
      auth: {
        user: smtpConfig.user,
        pass: smtpConfig.pass
      }
    });
    
    await transporter.sendMail({
      from: `"OpenClaw" <${smtpConfig.user}>`,
      to: TARGET_EMAIL,
      subject: `📰 央视新闻每日汇总 - ${new Date().toLocaleDateString('zh-CN')}（${allNews.length}条）`,
      text: report
    });
    
    console.log('✅ 邮件发送成功！');
    console.log(`📧 发送给: ${TARGET_EMAIL}`);
    console.log(`📊 新闻条数: ${allNews.length}`);
    
  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

main();
