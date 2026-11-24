"use client";
import { useTransition } from "react";
import { unbookOfficeHour} from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";

type Props = {
  bookingId: string,
  onUnbook: (bookingId: string, booked: number) => void;
}

export default function UnbookButton({bookingId, onUnbook} : Props) {

  const [isPending, startTransition] = useTransition();

  function handleUnbook() {
    startTransition(async () => {
      const result = await unbookOfficeHour(bookingId);

    if (result.error || result.booked === null || result.booked === undefined) {
      //add error check?
      return;
    }
      onUnbook(bookingId, result.booked);

    });
  }

  return (
    <Button onClick={handleUnbook} disabled={isPending}>
      {isPending ? "Unbooking.." : "Unbook"}
      
    </Button>
  );
}
