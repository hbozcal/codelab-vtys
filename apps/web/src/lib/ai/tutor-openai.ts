const TUTOR_MODEL = "gpt-4o-mini";

export async function openAiTutorReply(
  message: string,
  opts: { lessonTitle?: string; codeSnippet?: string }
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY missing");
  }

  const lessonLine = opts.lessonTitle
    ? `Öğrenci şu derste: ${opts.lessonTitle}.`
    : "Öğrenci bir ders sayfasında.";
  const codeLine = opts.codeSnippet
    ? `Öğrencinin kod parçası:\n\`\`\`\n${opts.codeSnippet.slice(0, 4000)}\n\`\`\``
    : "";

  const system = [
    "Sen CodeLab VTYS için Türkçe konuşan bir kod öğretmenisin.",
    "Yalnızca programlama, SQL, HTML/CSS/JS ve platform dersleri hakkında yardım et.",
    "Ödev çözme, kişisel, hukuki veya ders dışı konularda kibarca reddet.",
    "Kısa, net ve öğretici ol; gerektiğinde küçük örnek ver.",
    lessonLine,
    codeLine,
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: TUTOR_MODEL,
      temperature: 0.4,
      max_tokens: 600,
      messages: [
        { role: "system", content: system },
        { role: "user", content: message },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("OpenAI empty response");
  return content;
}