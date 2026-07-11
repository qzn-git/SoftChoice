import { config } from 'dotenv';
config();

const apiKey = process.env.VITE_ARK_API_KEY;
if (!apiKey) {
  console.error('MISSING KEY');
  process.exit(1);
}

const baseUrl = 'https://ark.cn-beijing.volces.com/api/v3';
const body1 = {
  model: 'ep-20260705211140-599cv',
  input: [{
    role: 'user',
    content: [{
      type: 'input_text',
      text: '好用的笔记软件'
    }]
  }]
};
const body2 = {
  model: 'ep-20260705211140-599cv',
  messages: [{
    role: 'user',
    content: '好用的笔记软件'
  }]
};

const fetchAndLog = async (path, body) => {
  console.log('TEST', path);
  try {
    const res = await fetch(baseUrl + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });
    console.log('STATUS', res.status, res.statusText);
    const text = await res.text();
    console.log('BODY', text);
  } catch (err) {
    console.error('ERR', err?.message ?? err);
  }
};

(async () => {
  await fetchAndLog('/responses', body1);
  await fetchAndLog('/chat/completions', body2);
})();
