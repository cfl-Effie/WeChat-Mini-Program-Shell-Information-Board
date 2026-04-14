const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const axios = require('axios');
const cheerio = require('cheerio');

// 调用 DeepSeek API 生成新标题和摘要
async function generateTitleAndSummary(content) {
  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY; // 需要在云函数环境变量中配置
  if (!DEEPSEEK_API_KEY) {
    throw new Error('未配置 DEEPSEEK_API_KEY 环境变量');
  }
  const url = 'https://api.deepseek.com/v1/chat/completions';
  const payload = {
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: '你是一个内容编辑助手。请根据文章内容，生成一个简洁明了的新标题（20字以内）和一段100字左右的摘要。请以JSON格式输出：{"title":"新标题","summary":"摘要内容"}' },
      { role: 'user', content: content.substring(0, 3000) }
    ],
    temperature: 0.7
  };
  const headers = {
    'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
    'Content-Type': 'application/json'
  };
  try {
    const response = await axios.post(url, payload, { headers, timeout: 15000 });
    const aiOutput = response.data.choices[0].message.content;
    // 解析 JSON
    const parsed = JSON.parse(aiOutput);
    return { aiTitle: parsed.title, aiSummary: parsed.summary };
  } catch (err) {
    console.error('AI调用失败:', err);
    // 降级：返回默认标题和摘要
    return { aiTitle: 'AI生成失败，请手动处理', aiSummary: content.substring(0, 200) };
  }
}

exports.main = async (event, context) => {
  const { link } = event;
  const { OPENID } = cloud.getWXContext();

  // 1. 抓取公众号文章页面
  let html = '';
  try {
    const res = await axios.get(link, { timeout: 10000 });
    html = res.data;
  } catch (err) {
    return { success: false, message: '抓取文章失败，请检查链接是否有效' };
  }

  const $ = cheerio.load(html);
  // 提取原标题
  const originalTitle = $('meta[property="og:title"]').attr('content') || $('title').text();
  // 提取封面图
  const coverUrl = $('meta[property="og:image"]').attr('content') || '';
  // 提取正文（公众号文章通常在 .rich_media_content 内）
  let content = $('.rich_media_content').text();
  if (!content) content = $('article').text();
  if (!content) content = $('body').text();
  content = content.substring(0, 3000); // 限制长度

  // 2. 简单查重（基于原标题，状态为 pending 或 approved）
  const existRes = await db.collection('articles').where({
    originalTitle: originalTitle,
    status: db.command.in(['pending', 'approved'])
  }).get();
  if (existRes.data.length > 0) {
    return { success: false, message: '该文章已存在，请勿重复提交' };
  }

  // 3. 提取发布时间（尝试多种模式）
  let pubTime = new Date();
  const timeMatch = html.match(/(\d{4}-\d{1,2}-\d{1,2})/g);
  if (timeMatch && timeMatch[0]) {
    pubTime = new Date(timeMatch[0]);
  }

  // 4. 调用 AI 生成新标题和摘要
  let aiTitle = '', aiSummary = '';
  try {
    const aiResult = await generateTitleAndSummary(content);
    // aiTitle = aiResult.aiTitle;
    // aiSummary = aiResult.aiSummary;
    // 临时：不调用真实 AI，生成默认标题和摘要
    let aiTitle = originalTitle; // 直接用原标题
    let aiSummary = content.substring(0, 100) + '...'; // 截取前100字作为摘要
  } catch (err) {
    console.error(err);
    aiTitle = 'AI生成标题失败';
    aiSummary = content.substring(0, 200);
  }

  // 5. 存入数据库，状态为 pending
  const addRes = await db.collection('articles').add({
    data: {
      originalTitle: originalTitle,
      coverUrl: coverUrl,
      aiTitle: aiTitle,
      aiSummary: aiSummary,
      link: link,
      pubTime: pubTime,
      submitterId: OPENID,
      status: 'pending',
      categoryId: '',   // 审核时分配
      viewCount: 0,
      favoriteCount: 0,
      createdAt: Date.now()
    }
  });

  return { success: true, message: '提交成功，等待管理员审核', id: addRes._id };
};