import { prisma } from "@/src/lib/prisma";

export async function getCourses(professorId: string) 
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

export async function getOfficeHours(professorId: string) {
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
        _count: {
          select : {
            bookings: true
          },
        },
        bookings: {
          include: {
            student: true,
            attachments: true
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



