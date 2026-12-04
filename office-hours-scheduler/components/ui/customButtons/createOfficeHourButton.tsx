"use client";
import { useTransition } from "react";
import { useState } from "react";
import { createCourse, createOfficeHour } from "@/src/lib/professoractions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTrigger, DialogHeader, DialogContent, DialogTitle, DialogFooter} from "@/components/ui/dialog";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OfficeHours } from "@/src/types/professorofficehour";

type Props = {
  courses: {
    id: string;
    code: string;
    name: string;
  }[],
  onCreated: (officeHour: OfficeHours[number]) => void;
};

export default function CreateOfficeHourButton({courses, onCreated} : Props) {

  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");

  function handleCreate(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createOfficeHour(formData);

      if(!result.officeHour || result.error) {
        setError(result.error);
      }
      
      else {
        setOpen(false);
        onCreated(result.officeHour);
      }
    });
  }

  return (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button onClick={() => setOpen(true)}>Create Office Hour</Button>}>
                </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] space-y-3 w-full">
                <DialogHeader>
                  <DialogTitle>Create Office Hour</DialogTitle>
                  <DialogDescription>Add an office hour for a course you are teaching.</DialogDescription>
                </DialogHeader>

              <form action={handleCreate}>
                {/* Course selection */}
                <div className="grid grid-cols-2 gap-4">
                  <Label>Course</Label>

                  <Select name="courseId">
                    <SelectTrigger>
                      <SelectValue placeholder="Select a course">
                        
                       {( state ) => {
                        if(!state) return "Select a course";
                        const course = courses.find((c) => c.id === state);
                        //extra ternary expression to avoid ts errors
                        return course ? `${course.code}` : "Select a course";
                      }}

                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="w-max">
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.code} – {course.name}

                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    type="datetime-local"
                    name="startTime"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />

                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    type="datetime-local"
                    name="endTime"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                   <Label htmlFor="Location">Location</Label>
                  <Input
                    id="location"
                    name="location"
                    type="text"
                    value={location}
                    onChange={(e) => setCapacity(e.target.value)}
                    required
                  />

                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    name="capacity"
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    required
                  />
                </div>
              {error && <p className="mt-4 text-center rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              
              <DialogFooter className="mt-4">
                <Button type="submit">Create Office Hour</Button>
                
              </DialogFooter>
              </form>
              </DialogContent>
              
            </Dialog>
  );
}
