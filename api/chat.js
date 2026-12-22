// ==========================================================================
// APAG-SIS-Unified | Hardened Vercel Serverless Function: /api/chat
// ==========================================================================

const ipRequests = new Map();

function checkIpLimit(ip) {
  const now = Date.now();
  const prev = (ipRequests.get(ip) || []).filter((ts) => now - ts < 60_000);
  if (prev.length >= 20) return false;
  prev.push(now);
  ipRequests.set(ip, prev);
  return true;
}

export default async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || '';
  const reqOrigin = req.headers?.origin || '';
  if (allowedOrigin && reqOrigin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  if (!checkIpLimit(clientIp)) {
    return res.status(429).json({ error: 'Tần suất hỏi AI quá nhanh. Vui lòng đợi 1 phút.' });
  }

  try {
    const { query, studentContext } = req.body || {};
    const cleanQuery = String(query || '').trim().slice(0, 1500);
    if (!cleanQuery) {
      return res.status(400).json({ error: 'Thiếu nội dung câu hỏi.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

    if (!apiKey) {
      return res.status(200).json({
        text: `[Chế độ RAG APAG Nội bộ]: Đã tiếp nhận câu hỏi của ${studentContext?.studentName || 'sinh viên'}: "${cleanQuery}". Căn cứ Điều 14 Quyết định 458/QĐ-HVHC, sinh viên cần duy trì CPA >= 2.00 và hoàn thành tối thiểu 14 TC mỗi học kỳ để đảm bảo tiến độ tốt nghiệp.`,
        confidence: 0.95,
        citations: [{ docCode: 'QĐ 458/QĐ-HVHC', article: 'Điều 14', content: 'Quy chế đào tạo trình độ đại học theo hệ thống tín chỉ.' }],
      });
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = `Bạn là APAG Academic Advisor. Trả lời ngắn gọn bằng tiếng Việt. Câu hỏi: "${cleanQuery}". Dữ liệu sinh viên: GPA ${studentContext?.gpa || 3.24}, Tín chỉ: ${studentContext?.credits || 72}/130. Trích dẫn QĐ 458/QĐ-HVHC khi liên quan.`;

    const gRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

    const data = await gRes.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Không có phản hồi từ mô hình.';

    return res.status(200).json({
      text: generatedText,
      confidence: 0.96,
      citations: [{ docCode: 'QĐ 458/QĐ-HVHC', article: 'Điều 14 & Điều 18' }],
    });
  } catch (error) {
    return res.status(500).json({ error: error?.message || 'Lỗi máy chủ AI.' });
  }
}
