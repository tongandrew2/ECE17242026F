"use client";
import { useTransition } from "react";
import { enrollInCourse } from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function EnrollButton({ courseId }: { courseId: string }) {

  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleEnroll() {
    startTransition(async () => {
      const result = await enrollInCourse(courseId);

      if(!result.error) {
        router.refresh();
      }

    });
  }

  return (
    <Button onClick={handleEnroll} disabled={isPending}>
      {isPending ? "Enrolling.." : "Enroll"}
    </Button>
  );
}
