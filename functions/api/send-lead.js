
export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();

    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();
    const message = String(data.message || "").trim();

    if (!name || !phone) {
      return Response.json(
        { success: false, error: "Заполните имя и телефон" },
        { status: 400 }
      );
    }

    if (name.length > 100 || phone.length > 40 || message.length > 1000) {
      return Response.json(
        { success: false, error: "Слишком длинные данные" },
        { status: 400 }
      );
    }

    const token = env.TELEGRAM_BOT_TOKEN;
    const chatId = env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return Response.json(
        { success: false, error: "Ошибка конфигурации сервера" },
        { status: 500 }
      );
    }

    const text = [
      "📩 Новая заявка с сайта",
      "",
      `👤 Имя: ${name}`,
      `📞 Телефон: ${phone}`,
      `💬 Сообщение: ${message || "Не указано"}`
    ].join("\n");

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text
        })
      }
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      return Response.json(
        { success: false, error: "Не удалось отправить заявку" },
        { status: 502 }
      );
    }

    return Response.json({ success: true });

  } catch (error) {
    return Response.json(
      { success: false, error: "Ошибка обработки заявки" },
      { status: 500 }
    );
  }
}
