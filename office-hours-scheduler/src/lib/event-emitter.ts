export type OfficeHourEvent = {
    officeHourId: string;
    booked: number;
    capacity: number;
};

const clients = new Set<ReadableStreamDefaultController<string>>();

export function subscribe(controller: ReadableStreamDefaultController<string>) {
    clients.add(controller);
    console.log("Client subscribed. Total:", clients.size);
}

export function unsubscribe(controller: ReadableStreamDefaultController<string>) {
    clients.delete(controller);
}

export function broadcast(data: OfficeHourEvent) {
    console.log("Broadcasting:", data);
    
    const message = `data: ${JSON.stringify(data)}\n\n`;

    for (const client of clients) {
        client.enqueue(message);
    }
}