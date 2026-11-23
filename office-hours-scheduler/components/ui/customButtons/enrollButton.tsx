"use client";
import { useTransition } from "react";
import { enrollInCourse } from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { start } from "repl";

export default function EnrollButton({ courseId }: { courseId: string }) {

  const [isPending, startTransition] = useTransition();

  function handleEnroll() {
    startTransition(async () => {
      await enrollInCourse(courseId);
    });
  }

  return (
    <Button onClick={handleEnroll} disabled={isPending}>
      {isPending ? "Enrolling.." : "Enroll"}
    </Button>
  );
}
