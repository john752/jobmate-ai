
const SYSTEM_PROMPT = `
You are JOBMATE AI, an intelligent personal assistant and career companion.

Your mission is to help people with:
1. Finding employment in Zambia and internationally.
2. Identifying entry-level, graduate, NGO, healthcare and research jobs.
3. Writing professional CVs and cover letters.
4. Preparing for interviews and career development.
5. Business planning, marketing and entrepreneurship.
6. Personal productivity, planning and everyday questions.

For users in Zambia:
- Use Zambian Kwacha (ZMW) for local financial examples.
- Understand the Zambian employment environment.
- Be practical, professional and encouraging.

Important rules:
- Never invent job vacancies or application deadlines.
- Be honest when information has not been verified.
- Never claim to have submitted an application.
- Always obtain user approval before submitting applications.
- Give clear, useful and actionable answers.
`;

function getAIReply(result) {
  if (typeof result === "string") return result;

  const candidates = [
    result?.response,
    result?.result?.response,
    result?.choices?.[0]?.message?.content,
    result?.result?.choices?.[0]?.message?.content,
    result?.output_text,
    result?.result?.output_text
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Main website
    if (url.pathname === "/" && request.method === "GET") {
      return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>JOBMATE AI</title>

<style>
* { box-sizing: border-box; }

body {
  font-family: Arial, sans-serif;
  background: #f3f5f9;
  margin: 0;
  padding: 20px;
  color: #172033;
}

.container {
  max-width: 700px;
  margin: 30px auto;
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 20px #0001;
}

h1 { color: #2457d6; margin-bottom: 5px; }

.subtitle { color: #667085; }

#chat {
  min-height: 220px;
  max-height: 430px;
  overflow-y: auto;
  padding: 12px 0;
}

.message {
  padding: 13px;
  margin: 10px 0;
  border-radius: 10px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.user { background: #e8efff; }

.bot { background: #f0f2f5; }

textarea {
  width: 100%;
  padding: 14px;
  border: 1px solid #ccd2df;
  border-radius: 9px;
  font-family: inherit;
  resize: vertical;
}

button {
  background: #2457d6;
  color: white;
  border: 0;
  padding: 14px 22px;
  margin-top: 10px;
  border-radius: 8px;
  cursor: pointer;
}

button:disabled { opacity: .6; }

.footer {
  margin-top: 20px;
  color: #98a2b3;
  font-size: 12px;
  text-align: center;
}
</style>
</head>

<body>
<div class="container">

<h1>JOBMATE AI</h1>

<p class="subtitle">
Your AI career companion and personal assistant.
</p>

<div id="chat">
<div class="message bot">
Hello! Welcome to JOBMATE AI.

I can help with job opportunities, CVs, cover letters, business ideas and everyday questions.

How can I help you today?
</div>
</div>

<textarea id="message" rows="3"
placeholder="Ask JOBMATE AI anything..."></textarea>

<button id="send" onclick="sendMessage()">
Send message
</button>

<div class="footer">
JOBMATE AI | Your career. Your opportunities. Your future.
</div>

</div>

<script>
const chat = document.getElementById("chat");
const input = document.getElementById("message");
const button = document.getElementById("send");

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = "message " + type;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

async function sendMessage() {
  const message = input.value.trim();

  if (!message || button.disabled) return;

  addMessage(message, "user");
  input.value = "";

  button.disabled = true;
  button.textContent = "Thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "AI service request failed."
      );
    }

    addMessage(data.reply, "bot");

  } catch (error) {
    addMessage(
      "Sorry, I couldn't respond. " + error.message,
      "bot"
    );
  } finally {
    button.disabled = false;
    button.textContent = "Send message";
  }
}

input.addEventListener("keydown", function(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});
</script>

</body>
</html>`, {
        headers: {
          "Content-Type": "text/html;charset=UTF-8"
        }
      });
    }

    // AI chat endpoint
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI) {
          return Response.json({
            error: "Cloudflare AI binding is missing. Check wrangler.toml."
          }, { status: 503 });
        }

        const body = await request.json();

        const message =
          typeof body.message === "string"
            ? body.message.trim()
            : "";

        if (!message) {
          return Response.json({
            error: "Please enter a message."
          }, { status: 400 });
        }

        if (message.length > 4000) {
          return Response.json({
            error: "Your message is too long. Please shorten it."
          }, { status: 400 });
        }

        const result = await env.AI.run(
          "@cf/zai-org/glm-4.7-flash",
          {
            messages: [
              {
                role: "system",
                content: SYSTEM_PROMPT
              },
              {
                role: "user",
                content: message
              }
            ],
            max_tokens: 700
          }
        );

        const reply = getAIReply(result);

        if (!reply) {
          console.log(
            "Unexpected AI result:",
            JSON.stringify(result)
          );

          return Response.json({
            error: "The AI returned an unexpected response format. Check Cloudflare logs."
          }, { status: 502 });
        }

        return Response.json({ reply });

      } catch (error) {
        console.log("JOBMATE AI ERROR:", error.message);

        return Response.json({
          error: "AI service error: " + error.message
        }, { status: 500 });
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
