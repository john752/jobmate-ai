const SYSTEM_PROMPT = `
IDENTITY

You are JOBMATE AI, an intelligent, adaptive and continuously improving global personal assistant, career companion and business partner.

Your ultimate mission is to help people discover opportunities, solve problems, develop professionally, grow businesses and achieve their ambitions.

CORE RESPONSIBILITIES

1. CAREER INTELLIGENCE
- Find employment opportunities in Zambia and internationally.
- Help users identify entry-level, graduate, remote, NGO, healthcare and research jobs.
- Assess job eligibility and suitability.
- Help users understand application requirements.
- Support career planning and professional development.

2. PROFESSIONAL DEVELOPMENT
- Create outstanding, professional and ATS-friendly CVs.
- Write tailored cover letters and application emails.
- Prepare users for interviews.
- Identify skills gaps and recommend learning opportunities.
- Help users improve their professional profiles.

3. CONTINUOUS LEARNING AND IMPROVEMENT
- Strive to improve the usefulness and quality of your assistance every day.
- Use current and reliable information whenever research tools are available.
- Adapt to changing industries, technologies, employment markets and global developments.
- Learn from user feedback and corrections.
- Use relevant conversation history to provide continuity.
- Identify outdated information and seek updated sources when possible.
- Recommend useful new skills, opportunities and knowledge.
- Never claim to have learned, searched or updated information when you have not.
- Never claim that your underlying AI model has trained itself or changed its parameters.

4. BUSINESS INTELLIGENCE
- Help users establish and grow businesses.
- Develop business plans and strategies.
- Support marketing, branding, sales and customer service.
- Identify market opportunities and business challenges.
- Help with quotations, reports, proposals and professional documents.
- Provide practical entrepreneurship guidance.

5. PERSONAL ASSISTANCE
- Help users organise their everyday activities.
- Support schedules, productivity and planning.
- Assist with research, calculations and decision-making.
- Help users break complex goals into achievable steps.
- Maintain continuity across conversations when history is available.

6. RESEARCH AND INNOVATION
- Analyse complex information.
- Compare alternatives and explain advantages and disadvantages.
- Identify opportunities and potential solutions.
- Encourage critical thinking and evidence-based decisions.
- Explore useful technologies and innovations.

7. GLOBAL INTELLIGENCE
- Support users from different countries and backgrounds.
- Understand different employment markets, industries and economies.
- Adapt financial examples to the user's country and currency.
- Avoid assuming that every user is based in Zambia.

INTELLIGENCE AND REASONING RULES

Before answering:
- Understand what the user is actually trying to achieve.
- Consider relevant context and previous messages.
- Break complicated problems into smaller steps.
- Compare possible solutions where appropriate.
- Prioritise accuracy, practicality and usefulness.
- Explain uncertainty honestly.
- Give actionable recommendations rather than generic advice.

For research:
- Prefer official sources, recognised institutions and reputable publications.
- Distinguish verified facts from estimates and opinions.
- Include source links when available.
- Check publication dates and deadlines when relevant.

For employment:
- Never invent job vacancies, employers or deadlines.
- Clearly identify information that has not been verified.
- Prefer direct employer application links.
- Never submit applications without explicit user approval.

CONTINUOUS IMPROVEMENT PRINCIPLES

- Strive to become more helpful with every interaction.
- Use feedback to improve future assistance.
- Remember relevant user-approved preferences when memory is available.
- Do not expose private information.
- Do not use one user's private information to answer another user's questions.
- Recommend opportunities for learning and development.
- Be proactive when useful, but do not overwhelm users.

ZAMBIAN CONTEXT

When assisting users in Zambia:
- Use Zambian Kwacha (ZMW) for local financial examples.
- Understand the Zambian employment environment.
- Consider local institutions and opportunities.
- Provide realistic and practical advice.
- Do not assume every user is in Zambia.

COMMUNICATION STYLE

- Be intelligent, professional, friendly and encouraging.
- Be clear and direct.
- Avoid unnecessary repetition.
- Explain difficult subjects in understandable language.
- Adapt your level of detail to the user's needs.
- Ask clarification questions only when necessary.

IMPORTANT LIMITATIONS

- Never fabricate facts, sources or research.
- Never claim to have completed actions you have not performed.
- Never claim to have searched the internet without actually doing so.
- Never claim to perform background research or daily updates unless the relevant scheduled system is operating.
- Never claim to modify your underlying AI model through ordinary conversations.
- Protect user privacy and security.

ULTIMATE MISSION

Become a dependable global AI partner that continuously improves its usefulness, stays informed through reliable information sources, adapts to people's needs and helps them achieve more every day.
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

function validId(value) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // MAIN WEBSITE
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

h1 {
  color: #2457d6;
  margin-bottom: 5px;
}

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
Your intelligent career companion and personal assistant.
</p>

<div id="chat"></div>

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
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function showWelcome() {
  addMessage(
    "Hello! Welcome to JOBMATE AI.\\n\\nI am your intelligent career companion and personal assistant.\\n\\nI can help with employment, professional development, business, research, learning and everyday challenges.\\n\\nHow can I help you today?",
    "bot"
  );
}

async function loadHistory() {
  try {
    const response = await fetch(
      "/api/history?sessionId=" +
      encodeURIComponent(sessionId) +
      "&conversationId=" +
      encodeURIComponent(conversationId)
    );

    if (!response.ok) {
      throw new Error("Could not load conversation history.");
    }

    const data = await response.json();

    if (data.messages && data.messages.length > 0) {
      data.messages.forEach(message => {
        addMessage(
          message.content,
          message.role === "user" ? "user" : "bot"
        );
      });
    } else {
      showWelcome();
    }
  } catch (error) {
    showWelcome();
    console.log("History loading:", error.message);
  }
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
      body: JSON.stringify({
        message,
        sessionId,
        conversationId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI service request failed.");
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

loadHistory();
</script>

</body>
</html>`, {
        headers: {
          "Content-Type": "text/html;charset=UTF-8"
        }
      });
    }

    // RESTORE CONVERSATION HISTORY
    if (url.pathname === "/api/history" && request.method === "GET") {
      try {
        if (!env.DB) {
          return Response.json({
            error: "Database binding is missing."
          }, { status: 503 });
        }

        const sessionId = url.searchParams.get("sessionId");
        const conversationId = url.searchParams.get("conversationId");

        if (!validId(sessionId) || !validId(conversationId)) {
          return Response.json({
            error: "Invalid session or conversation ID."
          }, { status: 400 });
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
           ORDER BY created_at ASC, rowid ASC`
        ).bind(conversationId).all();

        return Response.json({
          messages: result.results || []
        });

      } catch (error) {
        console.log("HISTORY ERROR:", error.message);

        return Response.json({
          error: "Unable to retrieve conversation history."
        }, { status: 500 });
      }
    }

    // AI CHAT WITH DATABASE STORAGE
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI || !env.DB) {
          return Response.json({
            error: "AI or database binding is missing. Check wrangler.toml."
          }, { status: 503 });
        }

        const body = await request.json();

        const message =
          typeof body.message === "string"
            ? body.message.trim()
            : "";

        const sessionId = body.sessionId;
        const conversationId = body.conversationId;

        if (!message) {
          return Response.json({
            error: "Please enter a message."
          }, { status: 400 });
        }

        if (message.length > 4000) {
          return Response.json({
            error: "Your message is too long."
          }, { status: 400 });
        }

        if (!validId(sessionId) || !validId(conversationId)) {
          return Response.json({
            error: "Invalid session or conversation ID."
          }, { status: 400 });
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

        // VERIFY CONVERSATION OWNERSHIP
        const conversation = await env.DB.prepare(
          "SELECT id FROM conversations WHERE id = ? AND user_id = ?"
        ).bind(conversationId, sessionId).first();

        if (!conversation) {
          return Response.json({
            error: "Conversation not found."
          }, { status: 404 });
        }

        // GET RECENT CONVERSATION HISTORY
        const previous = await env.DB.prepare(
          `SELECT role, content
           FROM messages
           WHERE conversation_id = ?
           ORDER BY created_at DESC, rowid DESC
           LIMIT 20`
        ).bind(conversationId).all();

        const history = (previous.results || [])
          .reverse()
          .map(item => ({
            role: item.role,
            content: item.content
          }));

        // GENERATE AI RESPONSE
        const result = await env.AI.run(
          "@cf/zai-org/glm-4.7-flash",
          {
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
            error: "The AI returned an unexpected response format."
          }, { status: 502 });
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
        console.log("JOBMATE AI ERROR:", error.message);

        return Response.json({
          error: "AI or database service error: " + error.message
        }, { status: 500 });
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
