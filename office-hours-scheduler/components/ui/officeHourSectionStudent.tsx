"use client";
import { useEffect, useState } from "react";
import OfficeHourCardStudent from "@/components/ui/customCards/officeHourCardStudent";
import BookingCardStudent from "@/components/ui/customCards/bookingCardStudent";
import { Card, CardContent} from "@/components/ui/card";
import { getAvailableOfficeHour } from "@/src/lib/studentactions";
import type { UpcomingBookings, AvailableOfficeHours, EnrolledCourses} from "@/src/types/studentofficehour";
import type { OfficeHourEvent } from "@/src/lib/event-emitter";
type Props = {
  upcomingBookings: UpcomingBookings;
  availableOfficeHours: AvailableOfficeHours;
  enrolledCourses: EnrolledCourses
};

export default function OfficeHourSectionStudent({upcomingBookings, availableOfficeHours, enrolledCourses}: Props) {
  const [currentBookings, setCurrentBookings] = useState<UpcomingBookings>(upcomingBookings);
  const [currentOfficeHours, setCurrentOfficeHours] = useState<AvailableOfficeHours>(availableOfficeHours);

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
          break;
          }

        case "office-hour-created" : {
          const result = await getAvailableOfficeHour(data.officeHourId);

          if (!result.officeHour) break;
          const newOfficeHour = result.officeHour;

          const isEnrolled = enrolledCourses.some((course) => course.id === newOfficeHour.courseId);
          
          if(!isEnrolled) break;
          setCurrentOfficeHours((previous) => [...previous, newOfficeHour]);
          break;
          }

        case "office-hour-deleted" : {
          setCurrentOfficeHours((previous) => previous.filter((officeHour) => officeHour.id !== data.officeHourId))
          setCurrentBookings((previous) => previous.filter((bookings) => bookings.officeHour.id !== data.officeHourId))
          break;
          }
        }
      }

    source.onerror = (error) => {
      console.error("SSE connection error:", error);
    };

    return () => {
      source.close();
    };
  }, []);

  //Extra useEffect block to handle live updates for course enrollment/unenrollment
  useEffect(() => {
    setCurrentOfficeHours(availableOfficeHours);
    setCurrentBookings(upcomingBookings);
  }, [availableOfficeHours, upcomingBookings]);

  //upon making a booking: update the two state arrays accordingly
  function handleBook(booking: UpcomingBookings[number]) {
    setCurrentBookings(previous => [...previous, booking]);

    setCurrentOfficeHours(previous => previous.filter(officeHour => officeHour.id !== booking.officeHourId));
  }

  function handleUnbook(bookingId: string, booked: number) {
    const booking = currentBookings.find(
      booking => booking.id === bookingId
    );

    if (!booking) return;

    setCurrentBookings(previous => previous.filter(booking => booking.id !== bookingId));

    setCurrentOfficeHours(previous => [
      ...previous,
        {
          ...booking.officeHour,
          _count: {
            ...booking.officeHour._count,
            bookings: booked,
          },
        },
      ]);

  }

  return (
        <>
        {/* Upcoming bookings */}
        <section className="space-y-4">
          {currentBookings.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-slate-500">
                You don't have any upcoming bookings.
              </CardContent>
            </Card>
          ) : (
            currentBookings.map((booking) => (
                <BookingCardStudent key={booking.id} bookingId={booking.id} courseName={booking.officeHour.course.name} courseCode={booking.officeHour.course.code} start={booking.officeHour.start} end={booking.officeHour.end} location={booking.officeHour.location} capacity={booking.officeHour.capacity} booked={booking.officeHour._count.bookings} onUnbook={handleUnbook}/>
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
            location={officeHour.location}
            capacity={officeHour.capacity}
            booked={officeHour._count.bookings}
            onBooked={handleBook}
          />
            ))
          )}
        </section>
      </>
  );
}
