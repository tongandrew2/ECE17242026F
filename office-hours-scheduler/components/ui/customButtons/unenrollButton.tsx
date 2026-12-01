"use client";
import { useState, useTransition } from "react";
import { unenrollFromCourse } from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter} from "@/components/ui/dialog";

export default function UnenrollButton({ courseId, courseCode }: { courseId: string, courseCode: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleUnenroll() {
    setError(null);

    startTransition(async () => {
      const result = await unenrollFromCourse(courseId);


      if (!result.error) {
        router.refresh();
        setOpen(false);
      } 
      else {
        setError(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="destructive">
            Unenroll
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Unenroll from {courseCode}?</DialogTitle>

          <DialogDescription>
            Are you sure you want to unenroll from{" "}
            <strong>{courseCode}</strong>?
            This action will unbook all of your office hours with this course.
          </DialogDescription>
        </DialogHeader>

        <p className="text-sm font-medium text-destructive">
          This action cannot be undone.
        </p>

        {error && (
          <p className="text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Cancel
          </Button>

          <Button
            variant="destructive"
            onClick={handleUnenroll}
            disabled={isPending}
          >
            {isPending ? "Unenrolling..." : "Unenroll"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
