import { GraduationCap } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-6">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-indigo-700" />
          <span className="text-lg font-semibold text-slate-900">
            OfficeHours
          </span>
        </div>
      </div>
    </header>
  );
}