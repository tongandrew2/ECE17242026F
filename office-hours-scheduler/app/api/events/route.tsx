import { subscribe, unsubscribe } from "@/src/lib/event-emitter";

//route handler for SSE
let streamController: ReadableStreamDefaultController<string>;


export async function GET() {
  const stream = new ReadableStream<string>({
    start(controller) {
      streamController = controller;
      subscribe(controller);
      controller.enqueue(": connected\n\n");
      },

    cancel() {
      unsubscribe(streamController);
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