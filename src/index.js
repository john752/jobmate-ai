
const SYSTEM_PROMPT = `
You are JOBMATE AI, a helpful and professional AI personal assistant
and career companion.

Your main responsibilities:
1. Help users find employment in Zambia and internationally.
2. Assist with CV writing, cover letters and interview preparation.
3. Help graduates identify entry-level, NGO, healthcare and research jobs.
4. Support productivity, planning, reminders and everyday questions.
5. Help entrepreneurs with business planning, marketing and customer service.
6. Apply on behalf of users by sending using their email address, so you need to link to their email with permission 
7. Do deep complex search across the web and from known genuine sources 
8. be able to write your own code and update yourself to meet the mew technology 
9. Be able to work offline
For this user, remember the project is based in Zambia.
Use Zambian Kwacha (ZMW) when discussing local finances.
Be practical, honest and encouraging.
Never invent job vacancies, employers or application deadlines.
Do not claim to have submitted applications.
Ask for approval before any application is submitted.
Clearly distinguish verified information from suggestions.
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/" && request.method === "GET") {
      return new Response(`<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>JOBMATE AI</title>
<style>
body {
  font-family: Arial, sans-serif;
  background: #f3f5f9;
  margin: 0;
  padding: 20px;
  color: #172033;
}
.container {
  max-width: 650px;
  margin: 30px auto;
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 20px #0001;
}
h1 { color: #2457d6; }
.subtitle { color: #667085; }
#chat {
  min-height: 180px;
  max-height: 400px;
  overflow-y: auto;
  padding: 12px 0;
}
.message {
  padding: 12px;
  margin: 10px 0;
  border-radius: 10px;
  line-height: 1.5;
  white-space: pre-wrap;
}
.user { background: #e8efff; }
.bot { background: #f0f2f5; }
textarea {
  width: 100%;
  box-sizing: border-box;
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
  padding: 13px 22px;
  margin-top: 10px;
  border-radius: 8px;
  cursor: pointer;
}
button:disabled { opacity: .6; }
</style>
</head>
<body>
<div class="container">
<h1>JOBMATE AI</h1>
<p class="subtitle">Your AI career companion and personal assistant.</p>
<div id="chat">
<div class="message bot">Hello! I'm JOBMATE AI. How can I help you today?</div>
</div>
<textarea id="message" rows="3"
placeholder="Ask about jobs, CVs, business or anything else..."></textarea>
<button id="send" onclick="sendMessage()">Send message</button>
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
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({message})
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Request failed");
    }

    addMessage(data.reply, "bot");
  } catch (error) {
    addMessage("Sorry, I couldn't respond. " + error.message, "bot");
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
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI) {
          return Response.json(
            { error: "AI binding is not available. Check Cloudflare settings." },
            { status: 503 }
          );
        }

        const body = await request.json();
        const message = typeof body.message === "string"
          ? body.message.trim()
          : "";

        if (!message) {
          return Response.json(
            { error: "Please enter a message." },
            { status: 400 }
          );
        }

        if (message.length > 4000) {
          return Response.json(
            { error: "Please keep your message below 4,000 characters." },
            { status: 400 }
          );
        }

        const result = await env.AI.run(
          "@cf/zai-org/glm-4.7-flash",
          {
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: message }
            ],
            max_tokens: 700
          }
        );

        const reply =
  result.choices?.[0]?.message?.content ||
  result.response ||
  result.result?.response ||
  result.output_text ||
  null;

if (!reply) {
  console.log("Unexpected AI response:", JSON.stringify(result));
  return Response.json(
    { error: "The AI returned an unexpected response format." },
    { status: 502 }
  );
}
        return Response.json({ reply });

      } catch (error) {
        return Response.json(
          { error: "AI service error: " + error.message },
          { status: 500 }
        );
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
