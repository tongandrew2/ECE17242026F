"use client";
import { useState, useTransition } from "react";
import { unbookOfficeHour} from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";

type Props = {
  bookingId: string,
  onUnbook: (bookingId: string, booked: number) => void;
}

export default function UnbookButton({bookingId, onUnbook} : Props) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleUnbook() {
    setError(null);
    startTransition(async () => {
      const result = await unbookOfficeHour(bookingId);

    if (result.error || result.booked === null || result.booked === undefined) {
      setError(result.error);
      return;
    }
    else {
      onUnbook(bookingId, result.booked);
    }
    });
  }

  return (
    <div>
    <Button onClick={handleUnbook} disabled={isPending}>
      {isPending ? "Unbooking.." : "Unbook"}
      
    </Button>
          {(error && 
        <p className="text-sm text-red-500 mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
