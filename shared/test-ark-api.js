// 通过后端代理验证 AI 能力：ARK 密钥只保存在后端环境变量中，本脚本不再接触密钥。
const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001/api';

const query = '好用的笔记软件';

(async () => {
  console.log(`🔍 通过后端代理调用 AI 接口: ${baseUrl}/ai/chat`);
  console.log(`📝 查询内容: ${query}`);

  try {
    const response = await fetch(`${baseUrl}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: query }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.error(`❌ 调用失败: HTTP ${response.status} - ${data?.message || '无错误信息'}`);
      process.exit(1);
    }

    console.log('✅ 调用成功，返回内容:');
    console.log(data.data.content);
  } catch (error) {
    console.error(`❌ 请求失败: ${error.message}`);
    process.exit(1);
  }
})();
