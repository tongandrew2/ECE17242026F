
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import type { Bookings } from "@/src/generated/prisma/client";
import { prisma } from "@/src/lib/prisma";


export const instant = false;
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { GraduationCap, BookOpen, CalendarDays, Clock } from "lucide-react";
import LogoutButton from "@/components/ui/logout";

// Temporary placeholder data
const courses = [
  { code: "ECE1724", name: "Cloud Computing" },
  { code: "ECE1779", name: "Cloud Computing" },
  { code: "CSC108", name: "Introduction to Programming" },
];

const upcomingBookings = [
  {
    course: "ECE1724",
    professor: "Professor Smith",
    date: "Wednesday, November 18",
    time: "2:00 PM – 3:00 PM",
  },
];

async function getBookings(studentId: string): Promise<{
  bookings: Bookings[];
  error: string | null;
}>
{
  try {
    const bookings = await prisma.bookings.findMany({
      where: {studentID: studentId},
      orderBy: { id: "asc"},
    })
    return { bookings, error: null };
  } catch {
    return { bookings: [], error: "Error loading bookings" };
  }
}



export default async function StudentPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });


  // Authentication check
  if (!session) {
    redirect("/login");
  }

  // Authorization check
  if (session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const {bookings, error} = await getBookings(session.user.id);
  console.log("Bookings:", bookings);
  console.log("Error:", error);
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-7 w-7 text-indigo-700" />
            <span className="text-xl font-bold text-slate-900">
              OfficeHours
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">
              {session.user.name}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Dashboard content */}
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        <section>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {session.user.name}!
          </h1>
          <p className="mt-1 text-slate-500">
            Manage your courses and upcoming office hours.
          </p>
        </section>

        {/* Overview cards */}
        <section className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                My Courses
              </CardTitle>
              <BookOpen className="h-5 w-5 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{courses.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Upcoming Bookings
              </CardTitle>
              <CalendarDays className="h-5 w-5 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                {upcomingBookings.length}
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Courses */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">
            My Courses
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.code}>
                <CardHeader>
                  <CardTitle>{course.code}</CardTitle>
                  <CardDescription>{course.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-indigo-700">
                    View office hours →
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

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
            upcomingBookings.map((booking, index) => (
              <Card key={index}>
                <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{booking.course}</p>
                    <p className="text-sm text-slate-500">
                      {booking.professor}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      {booking.date}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {booking.time}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

