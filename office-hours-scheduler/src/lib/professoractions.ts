"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { auth }  from "@/src/lib/auth";
import { off } from "process";
import { Prisma } from "@/src/generated/prisma/client";


export async function createCourse(formData: FormData) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });

   if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized creation attempt.");
   }
   const professorId = session.user.id;
   const code = formData.get("code");
   const name = formData.get("name");
  
   //type validation for prisma
  if (typeof code !== "string" || typeof name !== "string") {
    throw new Error("Invalid form data");
  }

  try {
    await prisma.course.create({
      data: {
        professorId: professorId,
        code: code,
        name: name
      },
    });
  } catch (error) {
    if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return { error: "You already have a course with this code." };
  }
    return { error: "Error enrolling in course" };
  }
  revalidatePath("/professor");
  return { error: null };
}

/*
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
}*/


export async function createOfficeHour(formData: FormData) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });

   if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized creation attempt.");
   }
   const professorId = session.user.id;
   const courseId = formData.get("courseId");
   const start = formData.get("startTime");
   const end = formData.get("endTime");
   const capacity = formData.get("capacity");
    console.log({
    courseId: typeof courseId,
    start: typeof start,
    end: typeof end,
    capacity: typeof capacity,
  });
   //type validation for prisma
  if (typeof courseId !== "string" || typeof start !== "string" || typeof end !== "string" || typeof capacity !== "string") {
    throw new Error("Invalid form data");
  }

  try {
    await prisma.officeHour.create({
      data: {
        courseId: courseId,
        start: new Date(start),
        end: new Date(end),
        capacity: Number(capacity)
      },
    });
  } catch (error) {
    if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return { error: "You already have an office hour at this time." };
  }
    return { error: "Error creating office hour" };
  }
  revalidatePath("/professor");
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