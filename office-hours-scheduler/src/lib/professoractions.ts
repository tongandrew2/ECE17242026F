"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { auth }  from "@/src/lib/auth";
import { r2 } from "@/src/lib/r2";
import { Prisma } from "@/src/generated/prisma/client";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { broadcast } from "./event-emitter";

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
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        officeHours: {
          select: {
            id: true,
            bookings: {
              select: {
                attachments: {
                  select: {
                    fileKey: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if(!course) {
      return {error: "Course not found."}
    }

    
    const fileKeys = course.officeHours.flatMap((officeHour) => officeHour.bookings.flatMap((booking) => booking.attachments.map(attachment => attachment.fileKey)));
    await deleteR2Objects(fileKeys);
    await prisma.course.delete({
      where: {
        id: courseId
      },
    });

    for (const officeHour of course.officeHours) {
      broadcast({type: "office-hour-deleted", officeHourId: officeHour.id});
    }
    
    return { error: null };

  } catch (error) {
    return { error: "Error deleting course" };
  }
}


export async function getOfficeHour(officeHourId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
    });

  if(!session || session.user.role !== "PROFESSOR") {
    throw new Error("Unauthorized.");
    }
  const professorId = session.user.id;

  try {
    const result = await prisma.officeHour.findFirst({
      where : {
        id: officeHourId,
        course: {
          professorId: professorId
        }
      },
      include: {
        bookings: {
          include: {
            student: true,
            attachments: true
          }
        },
        _count: {
          select: {
            bookings: true
          }
        } 
      }
    })

    if(!result) {
      return {officeHour: null, error: "Office hour not found"}
    }
    return {officeHour: result, error: null}
  }
  catch (error) {
    console.error();
    return {officeHour: null, error: "Error fetching office hour"}
  }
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
   const location = formData.get("location");
   const capacity = formData.get("capacity");

   //type validation for prisma

  if (typeof courseId !== "string" || !courseId) {
    return {officeHour: null, error: "Please select a course."}
  }

  else if (typeof location !== "string" || !location) {
    return {officeHour: null, error: "Please specify a location."}
  }
  if (typeof start !== "string" || typeof end !== "string" || typeof capacity !== "string") {
    return {officeHour: null, error: "Invalid form data"};
  }

  const startDate = new Date(start);
  const now = new Date();


  if(startDate.getTime() < now.getTime()) {
    return {officeHour: null, error: "Start time must be later than current time."}
  }
  const endDate = new Date(end);
  if(startDate.getTime() > endDate.getTime()) {
    return {officeHour: null, error: "Start time must be earlier than end time."}
  }

  if(Number(capacity) < 1) {
    return {officeHour: null, error : "Capacity must be at least 1."}
  }
  
  try {
    const result = await prisma.officeHour.create({
      data: {
        courseId: courseId,
        start: startDate,
        end: endDate,
        capacity: Number(capacity),
        location: location,
        professorId: professorId
      },
      include: {
        course: true,
        _count: {
          select: {
            bookings: true
          }
        },
        bookings: {
          include: {
            student: true,
            attachments: true
          }
        }
      }
    });
    broadcast({type: "office-hour-created", officeHourId: result.id});


    revalidatePath("/professor");    
    return {officeHour: result, error: null};
  } catch (error) {
    if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return {officeHour: null, error: "You already have an office hour at this time."};
  }
    return {officeHour: null, error: "Error creating office hour" };
  }
}


export async function deleteOfficeHour(officeHourId: string) {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized deletion attempt.");
    }
    const professorId = session.user.id;
    
  try {
    const officeHour = await prisma.officeHour.findUnique({
      where: { id: officeHourId },
      select: {
        bookings: {
          select: {
            attachments: {
              select: {
                fileKey: true,
              },
            },
          },
        },
      },
    });

    if (!officeHour) {
      return ({error: "Office hour not found."})
    }

    // Use a flat map to avoid having to deal with 2d arrays of attachments
    const fileKeys = officeHour.bookings.flatMap(booking =>
      booking.attachments.map(attachment => attachment.fileKey)
    );


    await deleteR2Objects(fileKeys);
    await prisma.officeHour.delete({
      where: {
         id: officeHourId
         }
      });

    broadcast({type: "office-hour-deleted", officeHourId: officeHourId});

  } 

  catch (error) {
    return { error: "Error deleting office hour" };
  }
  revalidatePath("/professor");
  return { error: null };
}

export async function getDownloadUrl(attachmentId: string, fileKey: string, fileName: string) {
  try {
    
   const session = await auth.api.getSession({
      headers: await headers(),
    });

   if(!session || session.user.role != "PROFESSOR") {
      throw new Error("Unauthorized download attempt.");
   }


  const attachment = await prisma.bookingAttachment.findUnique({
    where: {id: attachmentId},
    select: {
      booking: {
        select: {
          officeHour: {
            select: {
              course: {
                select: {
                  professorId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

  if (!attachment || attachment.booking.officeHour.course.professorId !== session.user.id) {
      throw new Error("You are not the professor of this booking's course.");
    }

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

export async function deleteR2Objects(fileKeys: string[]) {
  if (fileKeys.length === 0) return;

  await r2.send(
    new DeleteObjectsCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Delete: {
        Objects: fileKeys.map(key => ({ Key: key })),
        Quiet: true,
      },
    })
  );
}