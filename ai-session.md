## Session Title (e.g., Debugging Docker Compose networking)
Implementation of SSE

### Prompt
 
For server-to-client real-time updates, what is a feasible method of SSE implementation?
 
### AI Response
 
I'd recommend implementing SSE using a **centralized server-side event broadcaster with a single SSE endpoint and client-side event listeners**.

The key is to avoid creating separate SSE connections or event-handling logic for every feature.

## **1. Proposed architecture**

**Client (Next.js)**

EventSource connection to /api/events

SSE connection / event stream

**SSE endpoint**

GET /api/events

Maintains connected clients and streams events

**Central Event Broadcaster**

publishEvent() / subscribe()

Manages connections and distributes events

Events published after successful mutations

**Server Actions / Backend**

Data mutations

**PostgreSQL / Prisma**

Persistent application data

The important distinction is that **Prisma handles persistent data, while the event broadcaster handles notifications**.

The broadcaster doesn't need to store your application data. It simply tells connected clients that something has changed.

## **2. How the implementation would work**

I'd divide it into four responsibilities.

### **A. Event broadcaster**

Create a centralized module, perhaps:

```
src/lib/events.ts
```

Its responsibilities are:

- Register connected clients.
- Allow clients to subscribe to events.
- Broadcast events to subscribers.
- Remove disconnected clients.

Conceptually, you'd expose two functions:

```
subscribe()
publishEvent()
```

### **B. SSE endpoint**

Create:

```
app/api/events/route.ts
```

This endpoint:

1. Authenticates the incoming request.
2. Registers the client with your event broadcaster.
3. Keeps the HTTP connection open.
4. Streams incoming events to the client.
5. Removes the subscription when the client disconnects.

Next.js Route Handlers support streaming responses through the standard Web Streams API.

### **C. Publish events from server actions**

This is where your existing application logic changes.

For example, consider a `example()` server action:

```
example()
    |
    v
Execute data mutation resulting from example()
    |
    v
Publish event from data mutation
    |
    v
Return success
```

The important part is that you publish the event **only after the database operation succeeds**.

You can apply this pattern to every mutation.

### **D. Client-side event listener**

I'd create a reusable React component or provider:

```
src/components/providers/EventProvider.tsx
```

It would:

1. Establish an `EventSource` connection inside `useEffect`.
2. Listen for incoming events.
3. Distribute those events to the relevant clients.
4. Close the connection when the provider unmounts.

For example:

```
const eventSource = new EventSource("/api/events");
```

You can register listeners for different event types:

```
eventSource.addEventListener("type1", ...);
eventSource.addEventListener("type2", ...);
eventSource.addEventListener("type3", ...);
```

The browser's native `EventSource` API handles reconnection when a connection is interrupted.

## **3. One important design decision: what should the events contain?**

I'd recommend using lightweight event payloads rather than broadcasting entire database records.

For example:

```
{
  type: "type",
  data: {
    info: "123",
    supplementaryinfo: "456"
  }
}
```

Your client receives the notification and decides what to do.

You have two approaches:

| Approach      | Description                                                 |
| ------------- | ----------------------------------------------------------- |
| State updates | Directly modify the relevant React state                    |
| Refetch data  | Call the appropriate server action to retrieve updated data |


## ** 4. In-memory broadcasting limitations**

This is particularly important.

An in-memory event broadcaster works when your application runs in a single Node.js process.

However, imagine you eventually deploy multiple server instances:

**Server A**

Client 1 connected

Receives event

**Server B**

Client 2 connected

Misses event

An event published to Server A's in-memory broadcaster doesn't automatically reach Server B.

You'd eventually need a shared pub/sub mechanism, such as Redis, or PostgreSQL LISTEN/NOTIFY.


### What Your Team Did With It
 
- Implemented SSE via event listeners and a server-sided event broadcaster.
- Due to the scope of the project, alternatives to in-memory broadcasting were not explored.

## Session Title (e.g., Debugging Docker Compose networking)
Implementation of confirmation dialog using Shadcn
### Prompt
 
Confirmation dialogue in base JS is restrictive and not customizable, making it difficult to enhance UX with it. Is there an alternate option?
 
### AI Response
Absolutely. Instead of JavaScript's native `window.confirm()`, I'd recommend using a **custom confirmation dialog component**.

Since you're using Next.js, React, and shadcn/ui with Base UI, you have a few options.

## **1. Use shadcn/ui AlertDialog (recommended)**

Shadcn provides an `AlertDialog` component specifically designed for confirmation actions.

It gives you:

- Customizable title and description.
- Custom confirmation and cancellation buttons.
- Destructive action styling (e.g. red Delete button).
- Modal behavior that prevents interacting with the background.
- Accessibility support, including keyboard navigation and focus management.

For example:

```
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">
      Delete
    </Button>
  </AlertDialogTrigger>

  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>
        Delete this?
      </AlertDialogTitle>

      <AlertDialogDescription>
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>

    <AlertDialogFooter>
      <AlertDialogCancel>
        Cancel
      </AlertDialogCancel>

      <AlertDialogAction onClick={handleDelete}>
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## **2. Use shadcn/ui Dialog**

You can also use the regular `Dialog` component.

The distinction:

| Component     | Intended use                                            |
| ------------- | ------------------------------------------------------- |
| `AlertDialog` | Confirming potentially destructive or important actions |
| `Dialog`      | General-purpose modal interactions                      |

For example, you might use `Dialog` for a form and `AlertDialog` when calling a destructive action.

## **3. Build your own confirmation component**

You could also build a reusable component that accepts props:

```
interface ConfirmationDialogProps {
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
}
```

This gives you complete control over the appearance and behavior, although you'd be reimplementing functionality that shadcn already provides.

**My recommendation:** Use `AlertDialog` for confirmations and `Dialog` for forms.

### What Your Team Did With It

- Implemented shadcn Dialog classes for confirmation and form input
- Did not opt to use AlertDialog as the team deemed Dialog to have more intuitive UX
