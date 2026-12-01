"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { auth }  from "@/src/lib/auth";
import { broadcast } from "@/src/lib/event-emitter";
import { r2 } from "@/src/lib/r2";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { Prisma } from "@/src/generated/prisma/client";

type UploadUrlResult = {
  url: string | null;
  key: string | null;
  error: string | null;
};

type AttachmentInput = {
  fileName: string;
  fileKey: string;
  contentType: string;
  size: number;
};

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
    return { error: null };
  } 
  catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case "P2002":
          return { error: "Already enrolled in this course." };

        case "P2003":
          return { error: "Course does not exist." };

        default:
          console.error("Prisma error:", error);
          return { error: "Database error while enrolling." };
      }
    }

      console.error("Unexpected error:", error);
      return { error: "An unexpected error occurred while enrolling." };
    }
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
    //find all bookings related to the unenrolled course

    const bookings = await prisma.bookings.findMany({
      where: {
        studentID: studentId,
        officeHour: {
          courseId: courseId
          }
        }
      });

    // Remove each booking and its R2 attachments
    for (const booking of bookings) {
      const result = await unbookOfficeHour(booking.id);

      if (result.error) {
        return {error: "Error unbooking related office hours from course"};
      }
    }

    await prisma.enrollment.delete({
        where: {
          studentId_courseId: {
            studentId: studentId,
            courseId: courseId
          }
        },
      });

  revalidatePath("/");

  return { error: null };
  }
  catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case "P2025":
          return { error: "Not enrolled in this course." };

        case "P2003":
          return { error: "Course does not exist." };

        default:
          console.error("Prisma error:", error);
          return { error: "Database error while unenrolling." };
      }
    }

      console.error("Unexpected error:", error);
      return { error: "An unexpected error occurred while unrolling." };
    }
}

export async function bookOfficeHour(officeHourId: string, attachments: AttachmentInput[]) {

   const session = await auth.api.getSession({
      headers: await headers(),
    });
   if(!session || session.user.role != "STUDENT") {
      throw new Error("Unauthorized booking attempt.");
   }

  const studentId = session.user.id;
  const validKeys = attachments.every((file) =>
    file.fileKey.startsWith(`attachments/${studentId}/`)
  );

  if (!validKeys) {
    return { booking: null, error: "Invalid attachment key" };
  }


  try {

    //preliminary capacity check until SSE is implemented
    //keep it as safety net when two students book at the same time?
    const bookingCount = await prisma.bookings.count({
      where: { officeHourId },
    });

    const officeHour = await prisma.officeHour.findFirst({
      where: {
        id: officeHourId
      },
      select: {
        capacity: true
      }
    });

    if(officeHour != null && bookingCount >= officeHour.capacity) {
      return ({booking: null, error: "Office hour is full"})
    }
    //end of preliminary check

    if(officeHour == null) {
      return ({booking: null, error: "Error finding office hour"})
    }

    const newBooking = await prisma.bookings.create({
      data: {
        officeHourId,
        studentID: studentId,
        attachments: {
          create: attachments.map((file) => ({
            fileName: file.fileName,
            fileKey: file.fileKey,
            contentType: file.contentType,
            size: file.size,
          })),
        },
      },
      include: {
        officeHour: {
          include: {
            course: true,
            _count: {
              select: { bookings: true },
            },
          },
        },
      },
    });

  const newBookingCount = await prisma.bookings.count({
      where: { officeHourId },
    });

    
  broadcast({type: "office-hour-updated", officeHourId, booked: newBookingCount, capacity: officeHour.capacity});
  revalidatePath("/student");
  return {booking: newBooking, error: null };
  } 
  catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        case "P2002":
          return { error: "You are already booked in this office hour." };

        case "P2003":
          return { error: "Office hour or student does not exist." };

        default:
          console.error("Prisma error:", error);
          return { error: "Database error while booking." };
      }
    }

      console.error("Unexpected error:", error);
      return { error: "An unexpected error occurred while booking." };
    }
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
    

    const booking = await prisma.bookings.findFirst({
      where: {
        id: bookingId,
        studentID: studentId
        },
      include: {
        attachments: true,
        officeHour : {
          select: {
            capacity: true
          }
        }
      }
    });

    if (!booking) {
      return {booked: null, error: "Booking not found." };
      }

    for (const attachment of booking.attachments) {
      await r2.send(
        new DeleteObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME!,
          Key: attachment.fileKey,
        })
      );
    }

    await prisma.bookings.delete({
      where: {
         id: bookingId
         }
      });

    //obtain information for SSE broadcast
    const officeHourId = booking.officeHourId;
    const capacity = booking.officeHour.capacity;
    const newBookingCount = await prisma.bookings.count({
      where: { officeHourId },
    });


    broadcast({type: "office-hour-updated", officeHourId, booked: newBookingCount, capacity: booking.officeHour.capacity});
    revalidatePath("/student");
    return {booked: newBookingCount, error: null}
  } 
  catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      switch (error.code) {
        //no need for p2025 here since !booking is checked earlier
        case "P2003":
          return { error: "Course does not exist." };

        default:
          console.error("Prisma error:", error);
          return { error: "Database error while unbooking." };
      }
    }

      console.error("Unexpected error:", error);
      return { error: "An unexpected error occurred while unbooking." };
    }
}

export async function createUploadUrl(fileName: string, contentType: string, size: number): Promise<UploadUrlResult> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
      });
    if(!session || session.user.role != "STUDENT") {
      throw new Error("Unauthorized download attempt.");
      }

    const studentId = session.user.id;

    const allowedTypes = ["application/pdf", "image/png", "image/jpeg"];
    const maxFileSize = 10 * 1024 * 1024;

    if(!allowedTypes.includes(contentType)) {
      return {url: null, key: null, error: "Unsupported content type"}
    }

    if(size <= 0 || size > maxFileSize) {
      return {url: null, key: null, error: "Maximum file size is 10 MB"}
    }

    
    const key = `attachments/${studentId}/${randomUUID()}`;
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      ContentType: contentType,
      });

      
    const url = await getSignedUrl(r2, command, {
    expiresIn: 300,
      });

    return {url, key, error: null};


  } catch (error) {
    return {url: null, key: null, error: "R2 connection failure" };
  }
}


export async function getAvailableOfficeHour(officeHourId: string) {
  try {
    const officeHour = await prisma.officeHour.findUnique({
      where: {
        id: officeHourId,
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

    return {
      officeHour,
      error: null,
    };
  } catch (error) {
    return {
      officeHour: null,
      error: "Error retrieving office hour",
    };
  }
}