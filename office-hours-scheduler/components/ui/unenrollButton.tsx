"use client";
import { useTransition } from "react";
import { unenrollFromCourse } from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";

export default function UnenrollButton({ courseId }: { courseId: string }) {

  const [isPending, startTransition] = useTransition();

  function handleUnenroll() {
    startTransition(async () => {
      await unenrollFromCourse(courseId);
    });
  }

  return (
    <Button onClick={handleUnenroll} disabled={isPending}>
      {isPending ? "Unenrolling.." : "Unenroll"}
    </Button>
  );
}
