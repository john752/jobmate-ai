

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response(
        `<!DOCTYPE html>
        <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>JOBMATE AI</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              background: #f3f5f9;
              margin: 0;
              padding: 24px;
              color: #172033;
            }
            .container {
              max-width: 600px;
              margin: 40px auto;
              background: white;
              padding: 24px;
              border-radius: 16px;
              box-shadow: 0 4px 20px #0001;
            }
            h1 { color: #2457d6; }
            input {
              width: 100%;
              box-sizing: border-box;
              padding: 14px;
              border: 1px solid #ccd2df;
              border-radius: 8px;
              margin: 12px 0;
            }
            button {
              background: #2457d6;
              color: white;
              border: 0;
              padding: 13px 20px;
              border-radius: 8px;
              cursor: pointer;
            }
            #reply { margin-top: 20px; line-height: 1.6; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>JOBMATE AI</h1>
            <p>Your AI assistant for jobs, career growth and productivity.</p>
            <p>What would you like help with today?</p>
            <input id="message" placeholder="Ask JOBMATE AI something...">
            <button onclick="sendMessage()">Send</button>
            <div id="reply"></div>
          </div>
          <script>
            async function sendMessage() {
              const message = document.getElementById("message").value;
              const reply = document.getElementById("reply");
              if (!message.trim()) return;
              reply.textContent = "JOBMATE AI is preparing your response...";
              try {
                const response = await fetch("/api/chat", {
                  method: "POST",
                  headers: {"Content-Type": "application/json"},
                  body: JSON.stringify({message})
                });
                const data = await response.json();
                reply.textContent = data.reply;
              } catch (error) {
                reply.textContent = "Something went wrong. Please try again.";
              }
            }
          </script>
        </body>
        </html>`,
        { headers: { "Content-Type": "text/html;charset=UTF-8" } }
      );
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      const { message } = await request.json();

      return Response.json({
        reply: `Welcome to JOBMATE AI! You said: "${message}". Job search and AI assistant features will be added in the next steps.`
      });
    }

    return new Response("Not found", { status: 404 });
  }
};
