"use client";
import { useTransition, useRef, useState} from "react";
import { bookOfficeHour, createUploadUrl} from "@/src/lib/studentactions";
import { deleteR2Objects } from "@/src/lib/professoractions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";;
import { Upload, File } from "lucide-react";
import type { UpcomingBookings } from "@/src/types/studentofficehour";
import StartAndEndTime from "@/components/ui/startAndEndTime";

type AttachmentInput = {
  fileName: string;
  fileKey: string;
  contentType: string;
  size: number;
};

type Props = {
  officeHourId: string,
  courseCode: string,
  start: Date,
  end: Date,
  location: string,
  remaining: number,
  onBooked: (booking: UpcomingBookings[number]) => void;
}

export default function BookButton({officeHourId, courseCode, start, end, location, remaining, onBooked } : Props) {
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputReference = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();


  function handleBook() {

    startTransition(async () => {
      const attachments: AttachmentInput[] = [];

      for (const file of files) {
        const uploadResult = await uploadFile(file);

        if(uploadResult.key == null || uploadResult.error) {
          setError(uploadResult.error);
          await deleteR2Objects(attachments.map((attachment) => attachment.fileKey));
          return;
        }

        attachments.push({
          fileName: file.name,
          fileKey: uploadResult.key,
          contentType: file.type,
          size: file.size,
        });
        
        console.log("uploaded:", uploadResult.key);
      }

      const result = await bookOfficeHour(officeHourId, attachments);

      if(result == null || result.error || !result.booking) {
        setError(result?.error ?? "Booking failed");
        await deleteR2Objects(attachments.map((attachment) => attachment.fileKey));
        return;
      }

      onBooked(result.booking);
      setError(null);
      setFiles([]);
      setOpen(false);
    });
  }

  async function uploadFile(file: File) {
    try {
      const result = await createUploadUrl(
        file.name,
        file.type,
        file.size
      );

      if (!result.url || !result.key) {
        return result;
      }


      const response = await fetch(result.url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!response.ok) {
        return {
          url: null,
          key: null,
          error: "Failed to upload file to R2"
        };
      }
      return result;
    }
    catch (error) {
      return {url: null, key: null, error: "File upload failure"};
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files ?? []);
    setFiles(selectedFiles);
  };

  function handleClose() {
    setOpen(false);
    setFiles([]);
    setError(null);
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if(!nextOpen) {
        handleClose();
      }
      else {
        setOpen(true);
      }
    }}>
      <DialogTrigger
        render={
          <Button disabled={remaining == 0} variant="default">
            Book
          </Button>
        }>
      </DialogTrigger>

      <DialogContent className="w-[calc(100%-2rem)] max-w-md min-w-0">
        <DialogHeader>
          <DialogTitle>Booking Confirmation</DialogTitle>

          <DialogDescription>
            Book the office hour for {courseCode}?
          </DialogDescription>

        </DialogHeader>

        <StartAndEndTime start={start} end={end} location={location}/>

        Upload files below for reference during the office hour:
        <input type="file" multiple ref={fileInputReference} onChange={handleFileChange} className="hidden"/>
        
        <Button onClick={() => fileInputReference.current?.click()}>
          <Upload /> Upload files
        </Button>

        <div className="w-full min-w-0 overflow-hidden rounded-lg border divide-y space-y-2">
        {//this doesn't guarantee that file names are unique. could be out of scope to fix
        files.map((file) =>
          <div key={file.name} className="flex items-center gap-3 p-3 min-w-0">
            <File className="shrink-0"/>
            <span className="flex-1 truncate text-sm min-w-0 ">{file.name}</span>
          </div>
        )}
        </div>

        {error && (
          <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </Button>

          <Button
            variant="default"
            onClick={handleBook}
            disabled={isPending || remaining <= 0}
          >
            {isPending ? "Booking..." : "Book"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
