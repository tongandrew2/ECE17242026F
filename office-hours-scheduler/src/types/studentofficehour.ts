import type { getBookings, getAvailableOfficeHours } from "@/src/lib/studentpage";

type BookingResult = Awaited<ReturnType<typeof getBookings>>;
type OfficeHourResult = Awaited<ReturnType<typeof getAvailableOfficeHours>>;

export type UpcomingBookings = BookingResult["bookings"];
export type AvailableOfficeHours = OfficeHourResult["availableOfficeHours"];