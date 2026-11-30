export type OfficeHourEvent =
  | {
      type: "office-hour-created";
      officeHourId: string;
    }
  | {
      type: "office-hour-updated";
      officeHourId: string;
      booked: number;
      capacity: number;
    }
  | {
      type: "office-hour-deleted";
      officeHourId: string;
    };


const globalForEvents = globalThis as typeof globalThis & {
  clients?: Set<ReadableStreamDefaultController<string>>;
};

const clients =
  globalForEvents.clients ??=
    new Set<ReadableStreamDefaultController<string>>();
    
export function subscribe(controller: ReadableStreamDefaultController<string>) {
    clients.add(controller);
    //console.log("Client subscribed. Total:", clients.size);
}

export function unsubscribe(controller: ReadableStreamDefaultController<string>) {
    clients.delete(controller);
    //console.log("Client subscribed. Total:", clients.size);
}

export function broadcast(data: OfficeHourEvent) {
    console.log("Broadcasting:", data);
    
    const message = `data: ${JSON.stringify(data)}\n\n`;
    //console.log("Connected clients:", clients.size);
    for (const client of clients) {
        try {
            //console.log("Sending to client");
            client.enqueue(message);
        } catch (error) {
            //console.error("Failed to send:", error);
            unsubscribe(client);
        }
    }
}