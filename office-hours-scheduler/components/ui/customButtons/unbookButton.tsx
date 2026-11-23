"use client";
import { useTransition } from "react";
import { unbookOfficeHour} from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";

export default function UnbookButton({ bookingId }: { bookingId: string }) {

  const [isPending, startTransition] = useTransition();

  function handleUnbook() {
    startTransition(async () => {
      await unbookOfficeHour(bookingId);
    });
  }

  return (
    <Button onClick={handleUnbook} disabled={isPending}>
      {isPending ? "Unbooking.." : "Unbook"}
    </Button>
  );
}
