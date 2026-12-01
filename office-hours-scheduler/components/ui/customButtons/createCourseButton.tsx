"use client";
import { useTransition } from "react";
import { useState } from "react";
import { createCourse } from "@/src/lib/professoractions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTrigger, DialogHeader, DialogContent, DialogTitle, DialogFooter} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


export default function CreateCourseButton() {

  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCreate(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createCourse(formData);

      if(!result.error) {
        setOpen(false);
      }
      else {
        setError(result.error);
      }
    });
  }

  return (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button onClick={() => setOpen(true)}>Create Course</Button>}>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Course</DialogTitle>
                  <DialogDescription>Add a course you are teaching.</DialogDescription>
                </DialogHeader>

              <form action={handleCreate}>
              <div className="space-y-3">
                <Label htmlFor="code">Course Code</Label>
                <Input id="code" name="code" required />
              
                <Label htmlFor="name">Course Name</Label>
                <Input id="name" name="name" required />
              </div>

              {error && <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              
              <DialogFooter className="mt-4">
                <Button type="submit">Create Course</Button>
                
              </DialogFooter>
              </form>
              </DialogContent>
              
            </Dialog>
  );
}
