"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { auth }  from "@/src/lib/auth";
import { off } from "process";
import { broadcast } from "@/src/lib/event-emitter";
import type { OfficeHourEvent } from "./event-emitter";
import { teeStream } from "next/dist/server/app-render/stream-ops";

export async function enrollInCourse(courseId: string) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });
   if(!session || session.user.role != "STUDENT") {
      throw new Error("Unauthorized enrollment attempt.");
   }
   const studentId = session.user.id;

  try {
    await prisma.enrollment.create({
      data: {
        courseId: courseId,
        studentId: studentId
      },
    });
  } catch (error) {
    return { error: "Error enrolling in course" };
  }
  
  revalidatePath("/student");
  return { error: null };
}

export async function unenrollFromCourse(courseId: string) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });
   if(!session || session.user.role != "STUDENT") {
      throw new Error("Unauthorized unenrollment attempt.");
   }
   const studentId = session.user.id;

  try {
    await prisma.enrollment.delete({
      where: {
        studentId_courseId: {
          studentId: studentId,
          courseId: courseId
        }
      },
    });
  } catch (error) {
    return { error: "Error enrolling in course" };
  }
  revalidatePath("/");
  return { error: null };
}


export async function bookOfficeHour(officeHourId: string) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });
   if(!session || session.user.role != "STUDENT") {
      throw new Error("Unauthorized booking attempt.");
   }

   const studentId = session.user.id;

  try {
    /*
    const capacityCheck = await prisma.officeHour.findFirst({
      where: {
        id: officeHourId
      },
      include: {
         capacity: true,
          _count: {
            select : {
              bookings: true
            }
          }
        }
    });

    //this shouldn't be possible if the button is disabled as expected. just a safety net for unexpected behavior
    if(!capacityCheck) {
      return {error: "Booking not found"}
    }
    
    if( capacityCheck?.capacity == capacityCheck?._count.bookings) {
      return {error : "Booking is full"}
    }*/
    await prisma.bookings.create({
      data: {
        officeHourId: officeHourId,
        studentID: studentId
      },
    });
    
  const bookingCount = await prisma.bookings.count({
    where: { officeHourId },
  });

  //broadcast({officeHourId, booked: bookingCount, capacity: capacityCheck.capacity});
  } 

  catch (error) {
    return { error: "Error booking office hour" };
  }
  revalidatePath("/student");
  return { error: null };
}


export async function unbookOfficeHour(bookingId: string) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });
   if(!session || session.user.role != "STUDENT") {
      throw new Error("Unauthorized enrollment attempt.");
   }
   const studentId = session.user.id;

  try {
    await prisma.bookings.delete({
      where: {
         id: bookingId
         }
      });
  } 


  catch (error) {
    return { error: "Error unbooking office hour" };
  }
  revalidatePath("/");
  return { error: null };
}