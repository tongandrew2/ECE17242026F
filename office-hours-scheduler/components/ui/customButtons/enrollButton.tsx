"use client";
import { useState, useTransition } from "react";
import { enrollInCourse } from "@/src/lib/studentactions";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function EnrollButton({ courseId }: { courseId: string }) {

  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  function handleEnroll() {
    
    startTransition(async () => {
      setError(null);
      const result = await enrollInCourse(courseId);

      if(!result.error) {
        router.refresh();
      }

      else {
        setError(result.error);
      }

    });
  }

  return (
    <div>
    <Button onClick={handleEnroll} disabled={isPending}>
      {isPending ? "Enrolling.." : "Enroll"}
    </Button>

      {(error && 
        <p className="text-sm text-red-500 mt-1">
          {error}
        </p>
      )}
    </div>
    
  );
}
