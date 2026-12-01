
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription} from "@/components/ui/card";
import { GraduationCap, BookOpen, CalendarDays, Clock, CodeSquare } from "lucide-react";
import LogoutButton from "@/components/ui/logout";
import EnrollButton from "@/components/ui/customButtons/enrollButton";
import UnenrollButton from "@/components/ui/customButtons/unenrollButton";
import OfficeHourSectionStudent from "@/components/ui/officeHourSectionStudent";
import { getBookings, getAvailableOfficeHours, getEnrolledCourses, getUnenrolledCourses } from "@/src/lib/studentpage";
export const instant = false;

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
  const [bookingsObject, coursesObject, unenrolledCoursesObject, availableOfficeHoursObject] = await Promise.all([
    getBookings(session.user.id),
    getEnrolledCourses(session.user.id),
    getUnenrolledCourses(session.user.id),
    getAvailableOfficeHours(session.user.id),
  ]);

  if (bookingsObject.error) {
    console.error("Bookings:", bookingsObject.error);
  }

  if (coursesObject.error) {
    console.error("Enrolled courses:", coursesObject.error);
  }

  if (unenrolledCoursesObject.error) {
    console.error("Unenrolled courses:", unenrolledCoursesObject.error);
  }

  if (availableOfficeHoursObject.error) {
    console.error("Available office hours:", availableOfficeHoursObject.error);
  }

  const courses = coursesObject.courses;
  const unenrolledCourses = unenrolledCoursesObject.unenrolledCourses;
  const upcomingBookings = bookingsObject.bookings;
  const availableOfficeHours = availableOfficeHoursObject.availableOfficeHours;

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

        {/* Courses */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">
            My Courses
          </h2>

          {coursesObject.error ? (
            <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Failed to load your courses. Please try again later.
            </p>
          ) : courses.length === 0 ? (
            <p className="text-sm text-slate-500">
              You aren't enrolled in any courses yet.
            </p>
          ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.code}>
                <CardHeader>
                  <CardTitle>{course.code}</CardTitle>
                  <CardDescription>{course.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <UnenrollButton courseId={course.id} courseCode={course.code}/>
                </CardContent>
              </Card>
            ))}
          </div>
          )}
        </section>
        

        <h2 className="text-xl font-semibold text-slate-900">
            Upcoming Office Hours
          </h2>
        {bookingsObject.error ? (
          <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Failed to load your bookings. Please try again later.
          </p>
          ) : (
        
        <OfficeHourSectionStudent upcomingBookings={upcomingBookings} availableOfficeHours={availableOfficeHours} enrolledCourses={courses}/>
          )}

        {/*Unenrolled courses sectiom*/}
        <section>

          <h2 className="text-xl font-semibold text-slate-900">
            Course Catalogue
          </h2>
          
          {unenrolledCoursesObject.error ? (
            <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Failed to load course catalog. Please try again later.
            </p>
          ) : unenrolledCourses.length === 0 ? (
            <p className="text-sm text-slate-500">
              There are no courses available for enrollment.
            </p>
          ) : (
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
          )}
        </section>
        
      </div>
    </main>
  );
}

