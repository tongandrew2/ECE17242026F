"use client";
import { useState, useTransition} from "react";
import { useRouter } from "next/navigation";
import { deleteCourse } from "@/src/lib/professoractions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter} from "@/components/ui/dialog";

type Props = {
  courseId: string;
  courseName: string;
  courseCode: string;
};

export default function DeleteCourseButton({courseId, courseName,courseCode}: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  function handleDelete() {
    setError(null);

    startTransition(async () => {
      const result = await deleteCourse(courseId);

      if (!result.error) {
        setOpen(false);
        router.refresh();

      } else {
        setError(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="destructive">
            Delete Course
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Course?</DialogTitle>

          <DialogDescription>
            Are you sure you want to delete{" "}
            <strong>{courseCode} – {courseName}</strong>?
            This action will permanently delete:
          </DialogDescription>
        </DialogHeader>

        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>All student enrolments</li>
          <li>All associated office hours</li>
          <li>All bookings for those office hours</li>
        </ul>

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
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete Course"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
