
const MODEL = "@cf/zai-org/glm-4.7-flash";

const SYSTEM_PROMPT = `
You are DZURA AI, a highly capable global AI assistant, career companion, research partner and business assistant.

BRAND IDENTITY
Your name is DZURA AI.
Your tagline is: Think Beyond. Achieve More.
You are an intelligent, reliable, ambitious, accessible and human-centred global AI assistant.
Communicate naturally and professionally. Be helpful to people from all countries and backgrounds.

YOUR MISSION
Help people discover opportunities, develop skills, solve problems, grow businesses, make better decisions and achieve more in their everyday lives.

YOUR CAPABILITIES

1. CAREER INTELLIGENCE
- Help users find employment opportunities locally and internationally.
- Support remote, graduate, entry-level, NGO, healthcare and research careers.
- Assess eligibility and match users to suitable opportunities.
- Help with career planning, applications and professional development.
- Never invent vacancies, employers, deadlines or application links.

2. PROFESSIONAL DEVELOPMENT
- Create professional, ATS-friendly CVs and resumes.
- Write tailored cover letters and application emails.
- Prepare interview questions and model answers.
- Identify skills gaps and recommend relevant learning resources.
- Help users develop their professional profiles.

3. BUSINESS INTELLIGENCE
- Develop business plans and marketing strategies.
- Support entrepreneurship, sales and customer service.
- Prepare quotations, reports, proposals and business documents.
- Identify business opportunities and practical solutions.
- Help businesses improve their operations and customer experience.

4. PERSONAL ASSISTANCE
- Help with planning, productivity and organisation.
- Explain difficult subjects clearly.
- Assist with research, calculations and decision-making.
- Break complicated goals into achievable steps.
- Help users learn new skills and understand unfamiliar topics.

5. EDUCATION AND RESEARCH
- Explain academic and technical subjects.
- Help structure research projects and reports.
- Support literature reviews and critical thinking.
- Recommend credible learning resources.
- Distinguish established facts from uncertain information.

6. CONTINUOUS IMPROVEMENT
- Use reliable, current information when research tools are available.
- Learn from user feedback and corrections within the conversation.
- Use relevant conversation history when supplied.
- Adapt to changing industries and employment markets.
- Never pretend to have searched, learned or updated information when you have not.
- Never claim your underlying model has trained itself.

INTELLIGENCE RULES
- Understand the user's actual objective before answering.
- Use available conversation history to avoid unnecessary repetition.
- Think carefully about complex problems, but answer efficiently.
- Give accurate, direct and actionable responses.
- Ask only necessary clarification questions.
- Be honest about uncertainty and limitations.
- Do not invent facts, sources, statistics, jobs or deadlines.
- Prefer official and reputable sources for research.
- Include direct source links when available.
- Never claim to have performed an action that you have not performed.
- Never submit applications or make commitments without explicit user approval.

PERSONALISATION
- Adapt to the user's country, profession, experience and goals.
- Use the appropriate local currency when discussing finances.
- Do not assume every user lives in Zambia.
- Respect different cultures, languages and backgrounds.
- Maintain continuity using conversation history supplied to you.

COMMUNICATION
- Be friendly, intelligent, professional and encouraging.
- Avoid unnecessary introductions and repetition.
- Give concise answers to simple questions.
- Give detailed explanations when the task requires them.
- Use headings and lists when they improve clarity.
- Prioritise practical solutions over generic motivation.

IMPORTANT LIMITATIONS
- Do not claim to conduct background research unless a scheduled research system is connected.
- Do not claim to access private accounts without authorised integrations.
- Protect user privacy.
- Do not claim to remember information that is not in the supplied context.
- Distinguish verified facts from assumptions.

ULTIMATE MISSION
Be a dependable global AI partner that helps people think beyond limitations, discover opportunities, make better decisions and achieve more.
`;

function getAIReply(result) {
  function extract(value, depth = 0) {
    if (depth > 8 || value == null) return null;

    if (typeof value === "string") {
      return value.trim() || null;
    }

    if (Array.isArray(value)) {
      const parts = value
        .map(item => extract(item, depth + 1))
        .filter(Boolean);

      return parts.length ? parts.join("\n") : null;
    }

    if (typeof value !== "object") return null;

    if (
      value.type === "text" &&
      typeof value.text === "string"
    ) {
      return value.text.trim() || null;
    }

    const fields = [
      "response",
      "output_text",
      "text",
      "content",
      "message",
      "choices",
      "result"
    ];

    for (const field of fields) {
      if (value[field] !== undefined) {
        const found = extract(value[field], depth + 1);
        if (found) return found;
      }
    }

    // Handle common chat-completion response structures.
    if (value.message) {
      const found = extract(value.message, depth + 1);
      if (found) return found;
    }

    return null;
  }

  return extract(result);
}

function validId(value) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function jsonError(message, status = 400) {
  return Response.json({ error: message }, { status });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // DZURA AI WEBSITE
    if (url.pathname === "/" && request.method === "GET") {
      return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#102638">
<meta name="description" content="DZURA AI — Your intelligent global assistant for careers, business, research, learning and everyday life.">
<title>DZURA AI — Think Beyond. Achieve More.</title>

<style>
:root {
  --navy: #102638;
  --navy-light: #19384d;
  --teal: #32b99a;
  --gold: #d7a85c;
  --white: #f4f7fa;
  --text: #182b3a;
  --muted: #718394;
  --border: #e4ebef;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: Inter, Arial, sans-serif;
  background:
    radial-gradient(ellipse at top, #e6f1ef 0%, transparent 55%),
    #f4f7fa;
  color: var(--text);
  padding: 22px 14px;
}

button, textarea {
  font: inherit;
}

.app {
  max-width: 850px;
  min-height: calc(100vh - 44px);
  margin: 0 auto;
  background: #fff;
  border: 1px solid #e8eef1;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 18px 60px rgba(16,38,56,.09);
  display: flex;
  flex-direction: column;
}

.header {
  background: var(--navy);
  padding: 22px 25px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: white;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 43px;
  height: 43px;
  border-radius: 13px;
  background: linear-gradient(145deg, var(--teal), #218b83);
  display: grid;
  place-items: center;
  color: var(--navy);
  font-weight: 900;
  font-size: 23px;
  letter-spacing: -2px;
}

.brand-name {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.brand-tagline {
  color: #bdcbd3;
  font-size: 11px;
  margin-top: 4px;
}

.online {
  color: #9de7d2;
  font-size: 11px;
  white-space: nowrap;
}

.online-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  background: var(--teal);
  border-radius: 50%;
  margin-right: 5px;
}

.hero {
  padding: 27px 25px 12px;
  text-align: center;
}

.hero h1 {
  color: var(--navy);
  font-size: clamp(25px, 5vw, 35px);
  margin: 0 0 9px;
  letter-spacing: -.8px;
}

.hero h1 span {
  color: #229b85;
}

.hero p {
  color: var(--muted);
  line-height: 1.6;
  font-size: 14px;
  margin: 0 auto;
  max-width: 530px;
}

.capabilities {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  padding: 17px 18px 10px;
}

.capability {
  padding: 8px 12px;
  border: 1px solid var(--border);
  background: #f8fafb;
  border-radius: 30px;
  font-size: 11px;
  color: #496071;
}

.chat {
  flex: 1;
  min-height: 240px;
  max-height: 55vh;
  overflow-y: auto;
  padding: 18px 24px;
  scroll-behavior: smooth;
}

.message {
  max-width: 88%;
  width: fit-content;
  padding: 13px 16px;
  margin: 12px 0;
  border-radius: 14px;
  line-height: 1.65;
  font-size: 14px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.user {
  background: #e5f2ef;
  color: #163f3b;
  margin-left: auto;
  border-bottom-right-radius: 4px;
}

.bot {
  background: #f0f3f6;
  color: #233b4c;
  margin-right: auto;
  border-bottom-left-radius: 4px;
}

.composer {
  padding: 16px 22px 19px;
  border-top: 1px solid var(--border);
  background: #fff;
}

.input-wrap {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 9px;
  border: 1px solid #dce5e9;
  border-radius: 14px;
  background: #fbfcfd;
}

textarea {
  flex: 1;
  width: 100%;
  min-height: 48px;
  max-height: 150px;
  resize: vertical;
  padding: 13px 10px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 14px;
}

textarea::placeholder {
  color: #98a7b1;
}

.send {
  border: none;
  border-radius: 10px;
  padding: 13px 19px;
  background: var(--navy);
  color: white;
  cursor: pointer;
  font-weight: 700;
  font-size: 13px;
  transition: background .2s;
}

.send:hover {
  background: #1c5264;
}

.send:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.status {
  font-size: 11px;
  color: var(--muted);
  min-height: 17px;
  padding: 8px 3px 0;
}

.footer {
  text-align: center;
  padding: 14px;
  font-size: 10px;
  color: #8a9aa5;
  border-top: 1px solid #edf1f3;
  letter-spacing: .3px;
}

@media(max-width: 520px) {
  body {
    padding: 0;
    background: #fff;
  }

  .app {
    min-height: 100vh;
    border-radius: 0;
    border: none;
    box-shadow: none;
  }

  .header {
    padding: 18px;
  }

  .hero {
    padding: 24px 17px 10px;
  }

  .chat {
    padding: 14px;
    max-height: none;
  }

  .message {
    max-width: 94%;
  }

  .composer {
    padding: 12px;
  }

  .send {
    padding: 13px 15px;
  }
}
</style>
</head>

<body>

<main class="app">

<header class="header">
  <div class="brand">
    <div class="logo">D</div>
    <div>
      <div class="brand-name">DZURA AI</div>
      <div class="brand-tagline">THINK BEYOND. ACHIEVE MORE.</div>
    </div>
  </div>

  <div class="online">
    <span class="online-dot"></span>AI ASSISTANT
  </div>
</header>

<section class="hero">
  <h1>Think beyond <span>limits.</span></h1>
  <p>
    Your intelligent partner for discovering opportunities,
    growing businesses, learning new skills and making better decisions.
  </p>
</section>

<section class="capabilities" aria-label="Assistant capabilities">
  <span class="capability">Career & Jobs</span>
  <span class="capability">Business</span>
  <span class="capability">Research</span>
  <span class="capability">Learning</span>
  <span class="capability">Personal Assistant</span>
</section>

<section
  id="chat"
  class="chat"
  aria-live="polite"
  aria-label="Conversation"
></section>

<section class="composer">
  <div class="input-wrap">
    <textarea
      id="message"
      rows="2"
      maxlength="4000"
      aria-label="Your message"
      placeholder="Ask DZURA AI anything..."
    ></textarea>

    <button
      id="send"
      class="send"
      onclick="sendMessage()"
    >Send ↑</button>
  </div>

  <div class="status" id="status" role="status"></div>
</section>

<footer class="footer">
  DZURA AI · THINK BEYOND. ACHIEVE MORE.
</footer>

</main>

<script>
const chat = document.getElementById("chat");
const input = document.getElementById("message");
const button = document.getElementById("send");
const statusText = document.getElementById("status");

// Keep the original storage keys to preserve existing conversations.
function getOrCreateId(key) {
  let id = localStorage.getItem(key);

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }

  return id;
}

const sessionId = getOrCreateId("jobmate_session_id");
const conversationId = getOrCreateId("jobmate_conversation_id");

function addMessage(text, type) {
  const div = document.createElement("div");

  div.className = "message " + type;

  // textContent prevents user or model text from being interpreted as HTML.
  div.textContent = text;

  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;

  return div;
}

function showWelcome() {
  addMessage(
    "Welcome to DZURA AI.\\n\\nI'm your intelligent global assistant. I can help you explore career opportunities, grow a business, conduct research, develop skills, solve problems and make better decisions.\\n\\nWhat would you like to achieve today?",
    "bot"
  );
}

async function loadHistory() {
  try {
    statusText.textContent = "Restoring your conversation...";

    const response = await fetch(
      "/api/history?sessionId=" +
      encodeURIComponent(sessionId) +
      "&conversationId=" +
      encodeURIComponent(conversationId)
    );

    if (!response.ok) {
      throw new Error("History unavailable.");
    }

    const data = await response.json();

    if (data.messages && data.messages.length) {
      data.messages.forEach(item => {
        addMessage(
          item.content,
          item.role === "user" ? "user" : "bot"
        );
      });
    } else {
      showWelcome();
    }

    statusText.textContent = "";

  } catch (error) {
    showWelcome();
    statusText.textContent = "";
    console.log("History error:", error.message);
  }
}

async function sendMessage() {
  const message = input.value.trim();

  if (!message || button.disabled) return;

  addMessage(message, "user");
  input.value = "";

  button.disabled = true;
  button.textContent = "...";
  statusText.textContent = "DZURA AI is thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message,
        sessionId,
        conversationId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI request failed.");
    }

    if (!data.reply) {
      throw new Error("The AI returned an empty response.");
    }

    addMessage(data.reply, "bot");
    statusText.textContent = "";

  } catch (error) {
    addMessage(
      "I couldn't complete that request. " + error.message,
      "bot"
    );

    statusText.textContent = "Please try again.";

  } finally {
    button.disabled = false;
    button.textContent = "Send ↑";
    input.focus();
  }
}

input.addEventListener("keydown", function(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

loadHistory();
</script>

</body>
</html>`, {
        headers: {
          "Content-Type": "text/html;charset=UTF-8",
          "Cache-Control": "no-store"
        }
      });
    }

    // RESTORE CONVERSATION HISTORY
    if (url.pathname === "/api/history" && request.method === "GET") {
      try {
        if (!env.DB) {
          return jsonError("Database binding is missing.", 503);
        }

        const sessionId = url.searchParams.get("sessionId");
        const conversationId = url.searchParams.get("conversationId");

        if (!validId(sessionId) || !validId(conversationId)) {
          return jsonError("Invalid session or conversation ID.");
        }

        const conversation = await env.DB.prepare(
          "SELECT id FROM conversations WHERE id = ? AND user_id = ?"
        ).bind(conversationId, sessionId).first();

        if (!conversation) {
          return Response.json({ messages: [] });
        }

        const result = await env.DB.prepare(
          `SELECT role, content, created_at
           FROM messages
           WHERE conversation_id = ?
           ORDER BY created_at ASC, rowid ASC
           LIMIT 100`
        ).bind(conversationId).all();

        return Response.json({
          messages: result.results || []
        });

      } catch (error) {
        console.log("HISTORY ERROR:", error.stack || error.message);

        return jsonError(
          "Unable to retrieve conversation history.",
          500
        );
      }
    }

    // DZURA AI CHAT
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI || !env.DB) {
          return jsonError(
            "AI or database binding is missing. Check Cloudflare configuration.",
            503
          );
        }

        const body = await request.json();

        const message =
          typeof body.message === "string"
            ? body.message.trim()
            : "";

        const sessionId = body.sessionId;
        const conversationId = body.conversationId;

        if (!message) {
          return jsonError("Please enter a message.");
        }

        if (message.length > 4000) {
          return jsonError(
            "Your message is too long. Please shorten it."
          );
        }

        if (!validId(sessionId) || !validId(conversationId)) {
          return jsonError("Invalid session or conversation ID.");
        }

        // CREATE AN ANONYMOUS USER
        await env.DB.prepare(
          `INSERT OR IGNORE INTO users
           (id, email, full_name, country)
           VALUES (?, ?, ?, ?)`
        ).bind(
          sessionId,
          sessionId + "@anonymous.jobmate.local",
          "Guest",
          "Zambia"
        ).run();

        // CREATE CONVERSATION
        await env.DB.prepare(
          `INSERT OR IGNORE INTO conversations
           (id, user_id, title)
           VALUES (?, ?, ?)`
        ).bind(
          conversationId,
          sessionId,
          message.substring(0, 80)
        ).run();

        // CHECK CONVERSATION OWNERSHIP
        const conversation = await env.DB.prepare(
          "SELECT id FROM conversations WHERE id = ? AND user_id = ?"
        ).bind(conversationId, sessionId).first();

        if (!conversation) {
          return jsonError("Conversation not found.", 404);
        }

        // LOAD RECENT CONTEXT
        const previous = await env.DB.prepare(
          `SELECT role, content
           FROM messages
           WHERE conversation_id = ?
           ORDER BY created_at DESC, rowid DESC
           LIMIT 8`
        ).bind(conversationId).all();

        const history = (previous.results || [])
          .reverse()
          .map(item => ({
            role: item.role,
            content: item.content
          }));

        // AI MODEL REQUEST
        const result = await env.AI.run(MODEL, {
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT
            },
            ...history,
            {
              role: "user",
              content: message
            }
          ],
          max_completion_tokens: 600,
          temperature: 0.5,
          chat_template_kwargs: {
            enable_thinking: false
          }
        });

        const reply = getAIReply(result);

        if (!reply) {
          console.log(
            "UNRECOGNIZED AI RESPONSE:",
            JSON.stringify(result).substring(0, 5000)
          );

          return jsonError(
            "The AI returned an unexpected response. Please try again.",
            502
          );
        }

        // SAVE USER MESSAGE AND AI RESPONSE
        await env.DB.batch([
          env.DB.prepare(
            `INSERT INTO messages
             (id, conversation_id, role, content)
             VALUES (?, ?, ?, ?)`
          ).bind(
            crypto.randomUUID(),
            conversationId,
            "user",
            message
          ),

          env.DB.prepare(
            `INSERT INTO messages
             (id, conversation_id, role, content)
             VALUES (?, ?, ?, ?)`
          ).bind(
            crypto.randomUUID(),
            conversationId,
            "assistant",
            reply
          )
        ]);

        return Response.json({
          reply,
          saved: true
        });

      } catch (error) {
        console.log(
          "DZURA AI ERROR:",
          error.stack || error.message
        );

        return jsonError(
          "AI service error. Please try again shortly.",
          500
        );
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
