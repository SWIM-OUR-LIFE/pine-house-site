// Vercel Serverless Function: POST /api/quote
// Requires Environment Variable: RESEND_API_KEY
export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  const data = req.body || {};
  const required = ['service', 'region', 'district', 'size', 'date', 'phone'];
  if (required.some((key) => !String(data[key] ?? '').trim())) return res.status(400).json({ ok: false, error: '필수 항목을 입력해 주세요.' });
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) { console.error('Missing RESEND_API_KEY'); return res.status(500).json({ ok: false, error: '메일 설정이 완료되지 않았습니다.' }); }
  const text = [
    '[파인하우스 간편 견적 문의]',
    `서비스: ${data.service}`,
    `지역: ${data.region} ${data.district}`,
    `공급 평수: ${data.size}평`,
    `주거 형태: ${data.building || '미선택'}`,
    `베란다 개수: ${data.balcony || '미입력'}`,
    `방문 희망 날짜: ${data.date}`,
    `전화번호: ${data.phone}`,
    `추가 요청사항: ${data.memo || '없음'}`,
    '', `접수 시간: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}`
  ].join('\n');
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'FINEHOUSE 견적문의 <quote@mail.finehouse.co.kr>', to: ['finejcom@naver.com'], subject: `[파인하우스 견적문의] ${data.region} ${data.district} / ${data.service}`, text })
    });
    const responseData = await result.json().catch(() => ({}));
    if (!result.ok) { console.error('Resend error:', responseData); return res.status(502).json({ ok: false, error: '메일 발송 서비스 오류' }); }
    return res.status(200).json({ ok: true, id: responseData.id });
  } catch (error) { console.error('Quote email failed:', error); return res.status(500).json({ ok: false, error: '메일 전송 중 오류' }); }
}
