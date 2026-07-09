import { config } from 'dotenv';
config();

const apiKey = process.env.VITE_ARK_API_KEY;

if (!apiKey) {
  console.error('❌ 错误：未配置VITE_ARK_API_KEY环境变量');
  console.log('请在.env文件中设置VITE_ARK_API_KEY');
  process.exit(1);
}

const query = '好用的笔记软件';
const baseUrl = 'https://ark.cn-beijing.volces.com/api/v3';
console.log(`🔍 测试ARK API调用`);
console.log(`🔑 API Key: ${apiKey.slice(0, 8)}...${apiKey.slice(-4)}`);
console.log(`📝 查询内容: ${query}`);
console.log('');

const endpointTests = [
  {
    path: '/responses',
    body: {
      model: 'ep-20260705211140-599cv',
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: query + ' 软件信息'
            }
          ]
        }
      ]
    }
  },
  {
    path: '/chat/completions',
    body: {
      model: 'ep-20260705211140-599cv',
      messages: [
        {
          role: 'user',
          content: query + ' 软件信息'
        }
      ]
    }
  },
  {
    path: '/v1/chat/completions',
    body: {
      model: 'ep-20260705211140-599cv',
      messages: [
        {
          role: 'user',
          content: query + ' 软件信息'
        }
      ]
    }
  }
];

async function testEndpoint(endpoint) {
  const url = baseUrl + endpoint.path;
  console.log(`📡 测试端点: ${url}`);
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(endpoint.body),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    console.log(`📊 HTTP状态码: ${response.status}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API调用成功！');
      console.log('📋 响应数据:');
      console.log(JSON.stringify(data, null, 2));
      
      const content =
        data.choices?.[0]?.message?.content ||
        data.response?.content?.[0]?.text ||
        data.output?.[0]?.content?.[0]?.text ||
        data.choices?.[0]?.text;
      if (content) {
        console.log('');
        console.log('📝 返回的内容:');
        console.log(content);
      }
      return true;
    } else {
      const text = await response.text();
      console.log(`❌ HTTP错误: ${response.status} - ${text || '无错误信息'}`);
      return false;
    }
  } catch (error) {
    clearTimeout(timeoutId);
    console.log(`❌ 请求失败: ${error.message}`);
    return false;
  }
}

for (const endpoint of endpointTests) {
  console.log(''.padEnd(50, '='));
  const success = await testEndpoint(endpoint);
  if (success) {
    console.log(''.padEnd(50, '='));
    console.log('🎉 找到正确的端点！');
    process.exit(0);
  }
  console.log('');
}

console.log(''.padEnd(50, '='));
console.log('❌ 所有端点测试失败');
process.exit(1);