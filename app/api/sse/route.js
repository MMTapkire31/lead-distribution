const clients = new Set()

export async function GET() {
  let controllerRef

  const stream = new ReadableStream({
    start(controller) {
      controllerRef = controller
      clients.add(controller)

      // Send initial connection message
      const msg = `data: connected\n\n`
      controller.enqueue(new TextEncoder().encode(msg))
    },
    cancel() {
      clients.delete(controllerRef)
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}

export function notifyClients() {
  for (const controller of clients) {
    try {
      const msg = `data: update\n\n`
      controller.enqueue(new TextEncoder().encode(msg))
    } catch (e) {
      clients.delete(controller)
    }
  }
}