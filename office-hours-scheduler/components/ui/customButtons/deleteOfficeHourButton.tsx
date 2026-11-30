"use client";
import { useState, useTransition } from "react";
import { deleteOfficeHour} from "@/src/lib/professoractions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter} from "@/components/ui/dialog";

type Props = {
  officeHourId: string;
  courseCode: string;
  startTime: Date;
  onDelete: (officeHourId: string) => void;
};

export default function DeleteOfficeHourButton({officeHourId, courseCode, startTime, onDelete}: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);

    startTransition(async () => {
      const result = await deleteOfficeHour(officeHourId);

      if (!result.error) {
        setOpen(false);
        onDelete(officeHourId);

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
            Delete Office Hour
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Office Hour?</DialogTitle>

          <DialogDescription>
            Are you sure you want to delete the office hour for{" "}
            <strong>{courseCode}</strong> starting at <strong>{String(startTime)}</strong>?
            This action will permanently delete:
          </DialogDescription>
        </DialogHeader>

        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>All student bookings</li>
          <li>All waitlist entries</li>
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
