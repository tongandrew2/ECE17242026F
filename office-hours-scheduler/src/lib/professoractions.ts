"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { auth }  from "@/src/lib/auth";
import { r2 } from "@/src/lib/r2";
import { Prisma } from "@/src/generated/prisma/client";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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


export async function deleteCourse(courseId: string) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });

    
    //maybe throw in anoteher authenticationt to confirmt the professor logged in owns the course?
   if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized delete attempt.");
   }
   const professorId = session.user.id;

  try {
    await prisma.course.delete({
      where: {
        id: courseId
      },
    });
    
  } catch (error) {
    return { error: "Error deleting course" };
  }
  revalidatePath("/professor");
  return { error: null };
}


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

if (typeof courseId !== "string" || !courseId) {
    return {error: "Please select a course."}
  }
  if (typeof start !== "string" || typeof end !== "string" || typeof capacity !== "string") {
    return {Error: "Invalid form data"};
  }

  const startDate = new Date(start);
  const now = new Date();


  if(startDate.getTime() < now.getTime()) {
    return {error: "Start time must be later than current time."}
  }
  const endDate = new Date(end);
  if(startDate.getTime() > endDate.getTime()) {
    return {error: "Start time must be earlier than end time."}
  }

  if(Number(capacity) < 1) {
    return {error : "Capacity must be at least 1."}
  }
  
  try {
    await prisma.officeHour.create({
      data: {
        courseId: courseId,
        start: startDate,
        end: endDate,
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
export async function deleteOfficeHour(officeHourId: string) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });
   if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized deletion attempt.");
   }
   const studentId = session.user.id;

  try {
    await prisma.officeHour.delete({
      where: {
         id: officeHourId
         }
      });
  } 


  catch (error) {
    return { error: "Error deleting office hour" };
  }
  revalidatePath("/professor");
  return { error: null };
}

export async function getDownloadUrl(fileKey: string, fileName: string) {
  try {

   const session = await auth.api.getSession({
      headers: await headers(),
    });

   if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized download attempt.");
   }

   //add security check: attachment id belonging to office hour of logged in profesor
    const command = new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: fileKey,
      ResponseContentDisposition: `attachment; filename="${fileName}"`,
      });

    const url = await getSignedUrl(r2, command, {
      expiresIn: 300,
      });

    return {url, error: null};

  } catch (error) {
    return {url: null, error: "R2 connection failure" };
  }
}