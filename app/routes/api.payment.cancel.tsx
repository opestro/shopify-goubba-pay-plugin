import { type LoaderFunctionArgs } from "@remix-run/node";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orderId");

  // Simple HTML page that closes the popup
  return new Response(
    `<!DOCTYPE html>
    <html>
      <head>
        <title>Payment Cancelled</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
          }
          .container {
            text-align: center;
            padding: 2rem;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          }
          h1 { font-size: 2.5rem; margin-bottom: 1rem; }
          p { font-size: 1.2rem; margin: 0.5rem 0; }
          .emoji { font-size: 4rem; margin-bottom: 1rem; }
          .auto-close { margin-top: 1rem; font-size: 0.9rem; opacity: 0.8; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="emoji">❌</div>
          <h1>Payment Cancelled</h1>
          <p>Order #${orderId} payment was cancelled</p>
          <p class="auto-close">This window will close automatically...</p>
        </div>
        <script>
          setTimeout(() => {
            window.close();
          }, 2000);
        </script>
      </body>
    </html>`,
    {
      headers: {
        "Content-Type": "text/html",
      },
    }
  );
};

