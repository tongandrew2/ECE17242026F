"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter} from "@/components/ui/card";
import { Calendar, Clock, Users, File, Map} from "lucide-react";
import DeleteOfficeHourButton from "@/components/ui/customButtons/deleteOfficeHourButton"
import { Prisma } from "@/src/generated/prisma/client";
import { Dialog, DialogDescription, DialogTrigger, DialogHeader, DialogContent, DialogTitle, DialogFooter} from "@/components/ui/dialog";
import { useState, useEffect} from "react";
import { getDownloadUrl, getOfficeHour } from "@/src/lib/professoractions";
import StartAndEndTime from "@/components/ui/startAndEndTime"
type OfficeHourWithBookings = Prisma.OfficeHourGetPayload<{
  include: {
    course: true,
    bookings: {
      include: {
        student: true,
        attachments: true,
      },
    },
  },
}>;

type Props = {
  id: string
  courseName: string;
  courseCode: string;
  start: Date;
  end: Date;
  location: string;
  capacity: number;
  booked: number;
  bookings: OfficeHourWithBookings["bookings"];
  onDelete: (officeHourId : string) => void;
};

export default function OfficeHourCardProfessor({id, courseName, courseCode, start, end, location, capacity, booked, bookings, onDelete}: Props) {
  const remaining = capacity - booked;
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentBookings, setCurrentBookings] = useState(bookings);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    
    async function fetchLatestBookings() {
      try {
        setLoading(true);
        const result = await getOfficeHour(id);
        if(result.error) {
          setError("Error updating office hour");
          return;
        }
        if(result.officeHour !== null && !result.error) {
          setCurrentBookings(result.officeHour.bookings)
          setError(null);
        }
      }
      finally {
        setLoading(false);
      }
      
    }

    fetchLatestBookings();
  }, [open]);


  async function handleDownload(attachmentId: string, fileKey: string, fileName: string) {
    const result = await getDownloadUrl(attachmentId, fileKey, fileName);
      if (result.error) {
        setError(result.error);
      return;
     }

     //url is guaranteed to exist if there is no error. add this condition so typescript doesn't complain
     if(result.url) {
        window.open(result.url, "_blank");
     }
    }
  

  

  return (
    <>
    <Card className="cursor-pointer hover:-translate-y-1 hover:shadow-lg hover:border-primary/50" onClick={() => setOpen(true)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{courseCode}</CardTitle>
            <CardDescription>{courseName}</CardDescription>
          </div>


        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4">

          <StartAndEndTime start={start} end={end} location={location}/>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Remaining capacity
              </span>
            </div>

            <p className="text-xl font-semibold">
              {remaining} / {capacity}
            </p>

            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{
                  width: `${(booked / capacity) * 100}%`,
                }}
              />
            </div>
          </div>

        </div>

        <div className="ml-auto flex flex-row items-end gap-3" onClick={(e)=> e.stopPropagation()}>
        <DeleteOfficeHourButton officeHourId={id} courseCode={courseCode} startTime={start} onDelete={onDelete}/>
        </div>
      </CardContent>
    </Card>


  <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="max-w-3xl sm:max-w-2xl max-h-[85vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>
          Office Hour for {courseCode} : {courseName}
        </DialogTitle>
        <StartAndEndTime start={start} end={end} location={location}/>
        <DialogDescription>
          View all student bookings and attachments here.
        </DialogDescription>
      </DialogHeader>

        <div className="space-y-3">

          {/*When mapping all bookings, map the student credentials, then map the attachments that each student booking has */}
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading bookings...</p> 
          ) : (currentBookings.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No students have booked this office hour yet.
            </p>
          ) : (
            currentBookings.map((booking) => (
              <div key={booking.id} className="rounded-lg border bg-card p-4 space-y-3 transition-colors hover:bg-muted/30">
                <p className="font-medium">{booking.student.name}</p>
                <p className="text-sm text-muted-foreground">
                  {booking.student.email}
                </p>
                <div className="mt-3 space-y-2">
                  {booking.attachments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No attachments
                    </p>
                  ) : (
                    booking.attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center gap-2 rounded-md bg-muted p-2 text-sm cursor-pointer"
                        onClick={() => handleDownload(attachment.id, attachment.fileKey, attachment.fileName)}
                      >
                        <File className="h-4 w-4 text-muted-foreground" />
                        <span>{attachment.fileName}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))
          )
        )}
        </div>
    </DialogContent>
  </Dialog>
  </>
  );
}
