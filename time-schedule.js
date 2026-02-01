#!/usr/bin/env node
/**
 * 每日时间管理提醒
 * 根据星期几发送不同的任务安排
 */

const nodemailer = require('nodemailer');

// SMTP 配置
const smtpConfig = {
  host: 'smtp.qq.com',
  port: 465,
  user: '2293785363@qq.com',
  pass: 'zbufdijwimesdjdi'
};

const TARGET_EMAIL = '2293785363@qq.com';

// 星期几
const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

// 时间表配置
const schedule = {
  // 周日
  0: `
⏰ **今日任务提醒 - ${days[0]}**

🏋️ **健身**: 17:00-18:00

📋 **晚间安排**:
- 18:00-19:00 吃饭/休息
- 19:00-20:00 💡 **头脑风暴**
- 20:00-21:00 💰 投资理财
- 21:00-22:00 🤖 AI 编程学习
- 22:00-23:00 🛠️ 开发新项目
- 23:00-24:00 🎮 自由时间

💡 **重点**: 头脑风暴产生新想法，再投资理财，最后落地开发
`,
  // 周一
  1: `
⏰ **今日任务提醒 - ${days[1]}**

🏋️ **健身**: 20:00-21:00

📋 **晚间安排**:
- 19:30-20:00 吃饭/休息
- 20:00-21:00 🏋️ **健身**
- 21:00-22:00 💡 **头脑风暴**
- 22:00-23:00 💰 投资理财
- 23:00-24:00 🤖 AI 编程学习

💡 **重点**: 保持一周节奏，周末头脑风暴，周中聚焦学习
`,
  // 周二
  2: `
⏰ **今日任务提醒 - ${days[2]}**

🏋️ **健身**: 20:00-21:00

📋 **晚间安排**:
- 19:30-20:00 吃饭/休息
- 20:00-21:00 🏋️ **健身**
- 21:00-22:00 💰 投资理财
- 22:00-23:00 🤖 AI 编程学习
- 23:00-24:00 🛠️ 开发新项目

💡 **重点**: 投资理财 + 编程落地
`,
  // 周三
  3: `
⏰ **今日任务提醒 - ${days[3]}**

🏋️ **健身**: 20:00-21:00

📋 **晚间安排**:
- 19:30-20:00 吃饭/休息
- 20:00-21:00 🏋️ **健身**
- 21:00-22:00 🛠️ 开发新项目
- 22:00-23:00 💡 **头脑风暴**
- 23:00-24:00 💰 投资理财

💡 **重点**: 开发落地 + 投资理财
`,
  // 周四
  4: `
⏰ **今日任务提醒 - ${days[4]}**

🏋️ **健身**: 20:00-21:00

📋 **晚间安排**:
- 19:30-20:00 吃饭/休息
- 20:00-21:00 🏋️ **健身**
- 21:00-22:00 🤖 AI 编程学习
- 22:00-23:00 💰 投资理财
- 23:00-24:00 💡 **头脑风暴**

💡 **重点**: AI 学习 + 投资理财
`,
  // 周五
  5: `
⏰ **今日任务提醒 - ${days[5]}**

🏋️ **健身**: 20:00-21:00

📋 **晚间安排**:
- 19:30-20:00 吃饭/休息
- 20:00-21:00 🏋️ **健身**
- 21:00-22:00 💡 **头脑风暴**
- 22:00-23:00 🛠️ 开发新项目
- 23:00-24:00 🎉 周末预热 / 自由安排

💡 **重点**: 头脑风暴 + 项目收尾，周末继续
`,
  // 周六
  6: `
⏰ **今日任务提醒 - ${days[6]}**

🏋️ **健身**: 17:00-18:00

📋 **全天安排**:
- 17:00-18:00 🏋️ **健身** ⏰
- 18:00-19:00 休息
- 19:00-20:00 💰 投资理财
- 20:00-21:00 💡 **头脑风暴**
- 21:00-22:00 🤖 AI 编程学习
- 22:00-23:00 🛠️ 开发新项目
- 23:00-24:00 🎮 自由时间

💡 **重点**: 周末大块时间，充分利用！
`
};

function getSchedule() {
  const day = new Date().getDay();
  return schedule[day] || schedule[0];
}

async function sendReminder() {
  const today = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const dayName = days[new Date().getDay()];
  
  const subject = `📅 时间管理提醒 - ${today}（${dayName}）`;
  const body = getSchedule();
  
  try {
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
      subject: subject,
      text: body
    });
    
    console.log('✅ 邮件发送成功！');
    console.log(`📧 发送给: ${TARGET_EMAIL}`);
    console.log(`📝 主题: ${subject}`);
    return true;
  } catch (error) {
    console.error('❌ 邮件发送失败:', error.message);
    return false;
  }
}

async function main() {
  const dayName = days[new Date().getDay()];
  console.log(`\n📅 ${dayName} 时间管理提醒`);
  console.log('='.repeat(30));
  
  await sendReminder();
  
  console.log('='.repeat(30));
  console.log('\n提示: 使用 cron 或任务计划程序定时运行此脚本');
  console.log('例如: 每天 18:00 运行\n');
}

main();
