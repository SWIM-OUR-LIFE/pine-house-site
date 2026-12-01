export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const {
      service,
      region,
      district,
      size,
      building,
      balcony,
      date,
      phone,
      memo
    } = req.body;

    const text = `
[파인하우스 간편 견적 문의]

서비스: ${service}
지역: ${region} ${district}
공급 평수: ${size}평
주거 형태: ${building || "미선택"}
베란다 개수: ${balcony}
방문 희망 날짜: ${date}
전화번호: ${phone}
추가 요청사항: ${memo || "없음"}
`;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "FINEHOUSE <onboarding@resend.dev>",
        to: ["finejcom@naver.com"],
        subject: "[파인하우스] 새로운 견적 문의",
        text
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        ok: false,
        error: data.message || "이메일 전송 실패"
      });
    }

    return res.status(200).json({ ok: true });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: "서버 오류"
    });
  }
}
