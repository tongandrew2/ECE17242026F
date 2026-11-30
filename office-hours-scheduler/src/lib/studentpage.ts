
import { prisma } from "@/src/lib/prisma";
import { AvailableOfficeHours } from "../types/studentofficehour";

export async function getBookings(studentId: string) {
  try {
    const bookings = await prisma.bookings.findMany({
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
              _count: {
                select : {
                  bookings: true
                }
              }
          }
        }
      }
    });


  return { bookings, error: null };
  } 
  catch {
    return { bookings: [], error: "Error loading bookings" };
  }
}


type GetAvailableOfficeHoursResult = {
  availableOfficeHours: AvailableOfficeHours;
  error: unknown | null;
};

export async function getAvailableOfficeHours(studentId: string): Promise<GetAvailableOfficeHoursResult> {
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
      include: {
         course: true,
          _count: {
            select : {
              bookings: true
            }
          }
      }
    });

  return { availableOfficeHours, error: null };
  } 
  catch {
    return { availableOfficeHours: [] as AvailableOfficeHours, error: "Error loading office hours" };
    } 
  }


export async function getEnrolledCourses(studentId: string) 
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

export async function getUnenrolledCourses(studentId: string) 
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