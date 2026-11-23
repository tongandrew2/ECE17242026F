"use client";
import { useEffect, useState } from "react";
//import type { AvailableOfficeHoursData } from "@/app/student/page";
import { Card, CardContent} from "@/components/ui/card";
import OfficeHourCardStudent from "./customcards/officeHourCardStudent";


export default function AvailableOfficeHours({initialOfficeHours} : {initialOfficeHours: AvailableOfficeHoursData}) {
  const [officeHours, setOfficeHours] = useState(initialOfficeHours);

  //SSE event handler to update office hour data in real-time
  useEffect(() => {
    const source = new EventSource("/api/events");

    source.onmessage = (event) => {
      const data = JSON.parse(event.data);

      setOfficeHours((current) =>
        current.map((officeHour) =>
          officeHour.id === data.officeHourId
            ? {
                ...officeHour,
                _count: {
                  ...officeHour._count,
                  bookings: data.booked,
                },
              }
            : officeHour
        )
      );
    };

    return () => source.close();
  }, []);

  return (
    <section className="space-y-4">
    <h2 className="text-xl font-semibold text-slate-900">
      Available Office Hours
    </h2>

    {officeHours.length === 0 ? (
      <Card>
         <CardContent className="py-8 text-center text-slate-500">
          There are no available office hours to book.
        </CardContent>
      </Card>
    ) : (
officeHours.map((officeHour) => (
  <OfficeHourCardStudent
    key={officeHour.id}
    officeHourId={officeHour.id}
    courseName={officeHour.course.name}
    courseCode={officeHour.course.code}
    start={officeHour.start}
    end={officeHour.end}
    capacity={officeHour.capacity}
    booked={officeHour._count.bookings}
    onBooked={() => {
      console.log("Removing office hour:", officeHour.id);

      setOfficeHours(current => {
        const updated = current.filter(
          oh => oh.id !== officeHour.id
        );

        console.log("Updated office hours:", updated);
        return updated;
      });
    }}
  />
))
    )}
  </section>
  );
}
