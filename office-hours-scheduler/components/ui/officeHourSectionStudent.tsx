"use client";
import { useState } from "react";
import OfficeHourCardStudent from "@/components/ui/customCards/officeHourCardStudent";
import BookingCardStudent from "@/components/ui/customCards/bookingCardStudent";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter} from "@/components/ui/card";

import type { UpcomingBookings, AvailableOfficeHours} from "@/src/types/studentofficehour";

type Props = {
  upcomingBookings: UpcomingBookings;
  availableOfficeHours: AvailableOfficeHours;
};

export default function OfficeHourSectionStudent({upcomingBookings, availableOfficeHours}: Props) {
  return (
        <>
        {/* Upcoming bookings */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Upcoming Office Hours
          </h2>

          {upcomingBookings.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-slate-500">
                You don't have any upcoming bookings.
              </CardContent>
            </Card>
          ) : (
            upcomingBookings.map((booking) => (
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
          {availableOfficeHours.length === 0 ? (
            <Card>
               <CardContent className="py-8 text-center text-slate-500">
                There are no available office hours to book.
                </CardContent>
            </Card>
            ) : (
          availableOfficeHours.map((officeHour) => (
          <OfficeHourCardStudent
            key={officeHour.id}
            officeHourId={officeHour.id}
            courseName={officeHour.course.name}
            courseCode={officeHour.course.code}
            start={officeHour.start}
            end={officeHour.end}
            capacity={officeHour.capacity}
            booked={officeHour._count.bookings}
          />
            ))
          )}
        </section>
      </>
  );
}
