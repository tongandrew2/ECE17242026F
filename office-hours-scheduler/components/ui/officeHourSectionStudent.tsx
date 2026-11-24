"use client";
import { useEffect, useState } from "react";
import OfficeHourCardStudent from "@/components/ui/customCards/officeHourCardStudent";
import BookingCardStudent from "@/components/ui/customCards/bookingCardStudent";
import { Card, CardContent} from "@/components/ui/card";

import type { UpcomingBookings, AvailableOfficeHours} from "@/src/types/studentofficehour";
import type { OfficeHourEvent } from "@/src/lib/event-emitter";
import { BookingsScalarFieldEnum } from "@/src/generated/prisma/internal/prismaNamespace";

type Props = {
  upcomingBookings: UpcomingBookings;
  availableOfficeHours: AvailableOfficeHours;
};

export default function OfficeHourSectionStudent({upcomingBookings, availableOfficeHours}: Props) {
  const [currentBookings, setCurrentBookings] = useState(upcomingBookings);
  const [currentOfficeHours, setCurrentOfficeHours] = useState(availableOfficeHours);

  useEffect(() => {
    const source = new EventSource("/api/events");

    //When a booking is broadcasted: remake the currentOfficeHours object to update the remaining capacity of the relevant office hour
    source.onmessage = (event) => {
      const data: OfficeHourEvent = JSON.parse(event.data);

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

       setCurrentBookings(previous =>
        previous.map(booking =>
          booking.officeHourId === data.officeHourId
            ? {
                ...booking, 
                  officeHour: {
                    ...booking.officeHour,
                      _count : {
                        bookings: data.booked
                      }
                  }
              }
            : booking
        )
      );
     
    };

    source.onerror = (error) => {
      console.error("SSE connection error:", error);
    };

    return () => {
      source.close();
    };
  }, []);

  //upon making a booking: update the two state arrays accordingly
  function handleBooked(booking: UpcomingBookings[number]) {
    setCurrentBookings(previous => [...previous, booking]);

    setCurrentOfficeHours(previous => previous.filter(officeHour => officeHour.id !== booking.officeHourId));
  }

  return (
        <>
        {/* Upcoming bookings */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Upcoming Office Hours
          </h2>

          {currentBookings.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-slate-500">
                You don't have any upcoming bookings.
              </CardContent>
            </Card>
          ) : (
            currentBookings.map((booking) => (
                <BookingCardStudent key={booking.id} bookingId={booking.id} courseName={booking.officeHour.course.name} courseCode={booking.officeHour.course.code} start={booking.officeHour.start} end={booking.officeHour.end} capacity={booking.officeHour.capacity} booked={booking.officeHour._count.bookings}/>
            ))
          )}
        </section>

        {/* Available bookings */}
        {/*use this component for sse imlementation
        <AvailableOfficeHours initialOfficeHours={availableOfficeHours}/>*/}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Available Office Hours
          </h2>
          {currentOfficeHours.length === 0 ? (
            <Card>
               <CardContent className="py-8 text-center text-slate-500">
                There are no available office hours to book.
                </CardContent>
            </Card>
            ) : (
          currentOfficeHours.map((officeHour) => (
          <OfficeHourCardStudent
            key={officeHour.id}
            officeHourId={officeHour.id}
            courseName={officeHour.course.name}
            courseCode={officeHour.course.code}
            start={officeHour.start}
            end={officeHour.end}
            capacity={officeHour.capacity}
            booked={officeHour._count.bookings}
            onBooked={handleBooked}
          />
            ))
          )}
        </section>
      </>
  );
}
