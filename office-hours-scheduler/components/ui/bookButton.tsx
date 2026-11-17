"use client";
import { useTransition } from "react";
import { bookOfficeHour} from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";

export default function BookButton({ officeHourId }: { officeHourId: string }) {

  const [isPending, startTransition] = useTransition();

  function handleBook() {
    startTransition(async () => {
      await bookOfficeHour(officeHourId);
    });
  }

  return (
    <Button onClick={handleBook} disabled={isPending}>
      {isPending ? "Booking.." : "Book"}
    </Button>
  );
}
