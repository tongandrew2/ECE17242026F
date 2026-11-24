import { subscribe, unsubscribe } from "@/src/lib/event-emitter";


export async function GET() {
  const stream = new ReadableStream<string>({
    
    start(controller) {
      subscribe(controller);
      controller.enqueue(": connected\n\n");
      },

    cancel(controller) {
      unsubscribe(controller);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}