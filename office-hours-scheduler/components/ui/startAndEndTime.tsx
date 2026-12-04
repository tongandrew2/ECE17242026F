import { Calendar, Clock, Map } from "lucide-react";

export default function StartAndEndTime({ start, end, location }: { start: Date; end: Date, location: String }) {

  return (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{start.toLocaleDateString("en-US")}</span>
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

            <div className="flex items-center gap-2 mb-2">
                <Map className="h-4 w-4 text-muted-foreground"/> {location}
              </div>
          </div>
  );
}
