import type { getBookings, getAvailableOfficeHours, getEnrolledCourses } from "@/src/lib/studentpage";

import { Prisma } from "@/src/generated/prisma/client";

export type AvailableOfficeHour = Prisma.OfficeHourGetPayload<{
  include: {
    course: true;
    _count: {
      select: {
        bookings: true;
      };
    };
  };
}>;

type BookingResult = Awaited<ReturnType<typeof getBookings>>;
type EnrolledCourseResult = Awaited<ReturnType<typeof getEnrolledCourses>>;

export type UpcomingBookings = BookingResult["bookings"];
export type AvailableOfficeHours = AvailableOfficeHour[];
export type EnrolledCourses = EnrolledCourseResult["courses"];