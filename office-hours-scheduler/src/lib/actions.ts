"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { auth }  from "@/src/lib/auth";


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
  revalidatePath("/");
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
