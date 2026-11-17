
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { Button } from "@/components/ui/button";
export const instant = false;
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { GraduationCap, BookOpen, CalendarDays, Clock, CodeSquare } from "lucide-react";
import LogoutButton from "@/components/ui/logout";
import EnrollButton from "@/components/ui/enrollButton";
import UnenrollButton from "@/components/ui/unenrollButton";
import UnbookButton from "@/components/ui/unbookButton";
import BookButton from "@/components/ui/bookButton";

//when grabbing office hour data, split it into 3 categories:
//1. upcoming office hours
  //retrieve the bookings that have a start time later than current time (avoid grabbing past bookings)

//2. waitlisted office hours
//3. unenrolled office hours
//don't bother with office hours of courses the student isn't enrolled in. 
async function getBookings(studentId: string) {
  try {
    const query = await prisma.bookings.findMany({
      where : {
        studentID: studentId,
        officeHour: {
          start: {
          gte: new Date(),
        },
    },
      },
      include: {
        officeHour: {
          include: {
            course: true,
          }
        }
      }
    });

    const bookings = query.map((booking) => ({
      id: booking.id,
      course: booking.officeHour.course,
      start: booking.officeHour.start,
      end: booking.officeHour.end
    }));


  return { bookings, error: null };
  } 
  catch {
    return { bookings: [], error: "Error loading bookings" };
  }
}

async function getEnrolledCourses(studentId: string) 
{
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: {studentId: studentId},
      include: {
        course: true
      }
    })

    const courses = enrollments.map( (enrollment) => ({
      id: enrollment.course.id,
      name: enrollment.course.name,
      code: enrollment.course.code,
      professor: enrollment.course.professorId
    }));

    return { courses, error: null };
  } 
  catch (error) {
    console.error("Error loading enrolled courses:", error);
    return { courses: [], error: error };
  }
}

async function getUnenrolledCourses(studentId: string) 
{
  try {
    const unenrolledCourses = await prisma.course.findMany({
      where: {
        enrollments : {
          none: {
            studentId: studentId,
          }
        }
      }
    });

    return { unenrolledCourses, error: null };
  } 
  catch {
    return { unenrolledCourses: [],  error: "Error loading unenrolled courses" };
  }
}



async function getAvailableOfficeHours(studentId: string) {
  try {
    const availableOfficeHours = await prisma.officeHour.findMany({
      where: {
        course: {
          enrollments: {
            some: {
              studentId: studentId
            }
          }
        },
        bookings : {
          none: {
            studentID: studentId
          }
        },
        start: {
          gte: new Date()
        }
      },
      include : {
        course: true
      }
    });

  return { availableOfficeHours, error: null };
  } 
  catch {
    return { availableOfficeHours: [], error: "Error loading office hours" };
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

  const bookingsObject = await getBookings(session.user.id);
  //implement proper error handling
  if(bookingsObject.error) {
    console.log(bookingsObject.error);
  }

  const coursesObject = await getEnrolledCourses(session.user.id);
  if(coursesObject.error) {
    console.log(coursesObject.error);
  }
  const courses = coursesObject.courses;

  const unenrolledCoursesObject = await getUnenrolledCourses(session.user.id);
  

  const unenrolledCourses = unenrolledCoursesObject.unenrolledCourses;

  const upcomingBookingsObject = await getBookings(session.user.id);
  const upcomingBookings = upcomingBookingsObject.bookings;

  const availableOfficeHoursObject = await getAvailableOfficeHours(session.user.id);
  const availableOfficeHours = availableOfficeHoursObject.availableOfficeHours;

  console.log(upcomingBookings.length);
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
                  <UnenrollButton courseId={course.id}/>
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
            upcomingBookings.map((booking) => (
              <Card key={booking.id}>
                <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{booking.course.name}</p>
                    <p className="text-sm text-slate-500">
                      {/*booking.professor*/}placeholder in case i want to implement profesor
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      {booking.start.toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {booking.start.toLocaleTimeString()}
                    </span>

                    <UnbookButton bookingId={booking.id}/>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </section>

        {/* Available bookings */}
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
              <Card key={officeHour.id}>
                <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{officeHour.course.name}</p>
                    <p className="text-sm text-slate-500">
                      {/*booking.professor*/}placeholder in case i want to implement profesor
                    </p>
                  </div>



                  <div className="flex flex-col gap-1 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      {officeHour.start.toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {officeHour.start.toLocaleTimeString()}
                    </span>
                    <span className="flex items-center gap-2">
                      Capacity:
                      {" " + officeHour.capacity}
                    </span>

                    <BookButton officeHourId={officeHour.id}/>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">
            Course Catalogue
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unenrolledCourses.map((course) => (
              <Card key={course.code}>
                <CardHeader>
                  <CardTitle>{course.code}</CardTitle>
                  <CardDescription>{course.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <EnrollButton courseId={course.id}/>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

