
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { Button } from "@/components/ui/button";

export const instant = false;
import { Card, CardContent, CardHeader, CardTitle, CardDescription} from "@/components/ui/card";
import { BriefcaseBusiness, BookOpen, CalendarDays, Clock, CodeSquare } from "lucide-react";
import LogoutButton from "@/components/ui/logout";
import EnrollButton from "@/components/ui/enrollButton";
import UnenrollButton from "@/components/ui/unenrollButton";
import UnbookButton from "@/components/ui/unbookButton";
import BookButton from "@/components/ui/bookButton";
import CreateCourseButton from "@/components/ui/createCourseButton";
import CreateOfficeHourButton from "@/components/ui/createOfficeHourButton";

async function getCourses(professorId: string) 
{
  try {
    const courses = await prisma.course.findMany({
      where: {
        professorId: professorId
      }
    });

    return { courses, error: null };
  } 
  catch (error) {
    console.error("Error loading enrolled courses:", error);
    return { courses: [], error: error };
  }
}

async function getOfficeHours(professorId: string) {
  try {
    const officeHours = await prisma.officeHour.findMany({
      where: {
        course : {
          professorId: professorId,
        },
        start: {
          gte: new Date()
        }
      },
      include : {
        course: true,
        bookings: {
          include: {
            student: true
          }
        }
      },
    });

  return { officeHours, error: null };
  } 
  catch {
    return { officeHours: [], error: "Error loading office hours" };
    } 
  }




export default async function ProfessorPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });


  // Authentication check
  if (!session) {
    redirect("/login");
  }

  // Authorization check
  if (session.user.role !== "PROFESSOR") {
    redirect("/login");
  }



  const coursesObject = await getCourses(session.user.id);
  //implement proper error handling
  if(coursesObject.error) {
    console.log(coursesObject.error);
  }

  const officeHoursObject = await getOfficeHours(session.user.id);
  if(officeHoursObject.error) {
    console.log(coursesObject.error);
  }
  const courses = coursesObject.courses;
  const officeHours = officeHoursObject.officeHours;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <BriefcaseBusiness className="h-7 w-7 text-indigo-700" />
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
            Welcome back, Professor {session.user.name}!
          </h1>
          <p className="mt-1 text-slate-500">
            Manage your courses and upcoming office hours.
          </p>
        </section>


        {/* Courses */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            My Courses
            </h2>

          <CreateCourseButton />
          </div>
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
          <div className="flex justify-between">
            <h2 className="text-xl font-semibold text-slate-900">
              Upcoming Office Hours
            </h2>
            <CreateOfficeHourButton courses={courses}/>
          </div>

          {officeHours.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-slate-500">
                You are not hosting any upcoming office hours.
              </CardContent>
            </Card>
          ) : (
            officeHours.map((officeHour) => (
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

                    <UnbookButton bookingId={officeHour.id}/>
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

