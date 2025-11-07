import axios from "axios";

const OPENAI_API_KEY = (process.env.OPEN_AI_API_KEY); // 🔑 paste your key

export async function sendToOpenAI(message, lang = "en") {
  const systemPrompt =
    lang === "ur"
      ? "تم ایک مددگار اردو چیٹ بوٹ ہو جو سادہ، مختصر اور دوستانہ انداز میں جواب دیتا ہے۔ ہر جواب 2 سے 3 جملوں سے زیادہ نہ ہو۔"
      : "You are a helpful English chatbot that responds briefly and clearly. Keep answers under 2–3 sentences.";

  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-3.5-turbo",
      max_tokens: 80, // 🔒 limits response length (~2–3 sentences)
      temperature: 0.7, // balanced creativity
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
    }
  );

  return response.data.choices[0].message.content.trim();
}


