import type { getCourses, getOfficeHours } from "@/src/lib/professorpage";

type OfficeHourResult = Awaited<ReturnType<typeof getOfficeHours>>;
export type OfficeHours = OfficeHourResult["officeHours"];


type CoursesResult = Awaited<ReturnType<typeof getCourses>>;
export type Courses = CoursesResult["courses"];