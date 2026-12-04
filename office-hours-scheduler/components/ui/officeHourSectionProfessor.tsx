"use client";
import { useEffect, useState } from "react";
import OfficeHourCardProfessor from "./customCards/officeHourCardProfessor";
import CreateOfficeHourButton from "./customButtons/createOfficeHourButton";
import { Card, CardContent} from "@/components/ui/card";

import type { OfficeHours, Courses } from "@/src/types/professorofficehour";
import type { OfficeHourEvent } from "@/src/lib/event-emitter";

type Props = {
  officeHours: OfficeHours,
  courses: Courses
};


export default function OfficeHourSectionProfessor({officeHours, courses}: Props) {
  const [currentOfficeHours, setCurrentOfficeHours] = useState(officeHours);

  useEffect(() => {
    const source = new EventSource("/api/events");

    //When a booking is broadcasted: remake the currentOfficeHours object to update the remaining capacity of the relevant office hour
    source.onmessage = async (event) => {
      const data: OfficeHourEvent = JSON.parse(event.data);
      switch(data.type) {
        case "office-hour-updated": {
          setCurrentOfficeHours(previous =>
            previous.map(officeHour =>
              officeHour.id === data.officeHourId
                ? {
                    ...officeHour,
                    _count: {
                      bookings: data.booked
                    }
                  }
                : officeHour
            )
          );
        }        
      }

     
    };

    source.onerror = (error) => {
      console.error("SSE connection error:", error);
    };

    return () => {
      source.close();
    };
  }, []);

  //Extra useeffect block to handle live updates for course deletion
  useEffect(() => {
    setCurrentOfficeHours(officeHours);
  }, [officeHours]);


  function handleCreated(newOfficeHour: OfficeHours[number]) {
    setCurrentOfficeHours(previous => [
      ...previous,
      newOfficeHour
    ]);
  }

  async function handleDeleted(officeHourId: string) {
    setCurrentOfficeHours((previous) =>
      previous.filter((officeHour) => officeHour.id !== officeHourId)
  );
}
  return (
        <section className="space-y-4">
          <div className="flex justify-between">
            <h2 className="text-xl font-semibold text-slate-900">
              Upcoming Office Hours
            </h2>
            <CreateOfficeHourButton courses={courses} onCreated={handleCreated}/>
          </div>

          {currentOfficeHours.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-slate-500">
                You are not hosting any upcoming office hours.
              </CardContent>
            </Card>
          ) : (
            currentOfficeHours.map((officeHour) => (
              <OfficeHourCardProfessor key={officeHour.id} id={officeHour.id} courseName={officeHour.course.name} courseCode={officeHour.course.code} start={officeHour.start} end={officeHour.end} location={officeHour.location} capacity={officeHour.capacity} booked={officeHour._count.bookings} bookings={officeHour.bookings} onDelete={handleDeleted}/>
            ))
          )}
        </section>
  );
}
