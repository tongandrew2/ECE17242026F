
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription} from "@/components/ui/card";
import { BriefcaseBusiness } from "lucide-react";
import LogoutButton from "@/components/ui/logout";
import DeleteCourseButton from "@/components/ui/customButtons/deleteCourseButton";
import CreateCourseButton from "@/components/ui/customButtons/createCourseButton";
import CreateOfficeHourButton from "@/components/ui/customButtons/createOfficeHourButton";
import OfficeHourCardProfessor from "@/components/ui/customCards/officeHourCardProfessor";
import { getCourses, getOfficeHours } from "@/src/lib/professorpage";
import OfficeHourSectionProfessor from "@/components/ui/officeHourSectionProfessor";
export const instant = false;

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
    console.error("Courses: ", coursesObject.error);
  }
  const officeHoursObject = await getOfficeHours(session.user.id);
  if(officeHoursObject.error) {
    console.error("Office hours: ", officeHoursObject.error);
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
          {coursesObject.error ? (
            <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Failed to load your courses. Please try again later.
            </p>
          ) : courses.length === 0 ? (
            <p className="text-sm text-slate-500">
              You are not teaching any courses.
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
                  <DeleteCourseButton courseId={course.id} courseName={course.name} courseCode={course.code}/>
                </CardContent>
              </Card>
            ))}
          </div>
          )}
        </section>

        {/* Upcoming bookings */}
        <h2 className="text-xl font-semibold text-slate-900">
            Upcoming Office Hours
          </h2>
        {officeHoursObject.error ? (
            <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              Failed to load your office hours. Please try again later.
            </p>
          ) : (
        <OfficeHourSectionProfessor officeHours={officeHours} courses={courses}/>
          )}
      </div>
      
    </main>
  );
}

