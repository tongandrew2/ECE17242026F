import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users } from "lucide-react";
import BookButton from "@/components/ui/customButtons/bookButton";
import type { UpcomingBookings } from "@/src/types/studentofficehour";
import StartAndEndTime from "@/components/ui/startAndEndTime";

type Props = {
  officeHourId: string
  courseName: string;
  courseCode: string;
  start: Date;
  end: Date;
  location: string,
  capacity: number;
  booked: number;
  onBooked: (booking: UpcomingBookings[number]) => void;
};

export default function OfficeHourCardStudent({officeHourId, courseName, courseCode, start, end, location, capacity, booked, onBooked}: Props) {
  const remaining = capacity - booked;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{courseCode}</CardTitle>
            <CardDescription>{courseName}</CardDescription>
          </div>

          <Badge variant={remaining > 0 ? "default" : "destructive"}>
            {remaining > 0 ? "Available" : "Full"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4">

          <StartAndEndTime start={start} end={end} location={location}/>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Remaining capacity
              </span>
            </div>

            <p className="text-xl font-semibold">
              {remaining} / {capacity}
            </p>

            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{
                  width: `${(booked / capacity) * 100}%`,
                }}
              />
            </div>
          </div>

        </div>

        <div className="ml-auto flex flex-row items-end gap-3">
        <BookButton officeHourId={officeHourId} start={start} end={end} location={location} courseCode={courseCode} remaining={remaining} onBooked={onBooked}/>
        </div>
      </CardContent>
    </Card>
  );
}
