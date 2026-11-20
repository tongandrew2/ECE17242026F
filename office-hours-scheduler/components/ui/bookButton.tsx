"use client";
import { useTransition } from "react";
import { bookOfficeHour} from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";



export default function BookButton({ officeHourId, booked, capacity/*, onBooked */}: { officeHourId: string, capacity: number, booked: number/*, onBooked: () => void; */}) {

  const [isPending, startTransition] = useTransition();



  function handleBook() {
    startTransition(async () => {
      const result = await bookOfficeHour(officeHourId);

      /*
      if(!result.error) {
        onBooked();
      }*/
    });
  }

  return (
    <Button onClick={handleBook} disabled={isPending || booked==capacity}>
      {isPending ? "Booking.." : "Book"}
    </Button>
  );
}
