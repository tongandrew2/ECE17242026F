import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users } from "lucide-react";
import DeleteOfficeHourButton from "@/components/ui/customButtons/deleteOfficeHourButton"
type Props = {
  id: string
  courseName: string;
  courseCode: string;
  start: Date;
  end: Date;
  capacity: number;
  booked: number;
};

export default function OfficeHourCardProfessor({id, courseName, courseCode, start, end, capacity, booked}: Props) {
  const remaining = capacity - booked;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{courseCode}</CardTitle>
            <CardDescription>{courseName}</CardDescription>
          </div>


        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4">

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{start.toLocaleDateString()}</span>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                {start.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "America/Toronto",
                })}
                {" – "}
                {end.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "America/Toronto",
                })}
              </span>
            </div>
          </div>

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
        <DeleteOfficeHourButton officeHourId={id} courseCode={courseCode} startTime={start}/>
        </div>
      </CardContent>
    </Card>
  );
}
