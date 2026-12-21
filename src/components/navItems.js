
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Stethoscope,
  Bed,
  FileText,
  FlaskConical,
  Microscope,
  ChartNoAxesColumn
} from "lucide-react";

export const navItems = [
  { label: "Dashboard", path: "/dashboard", Icon: LayoutDashboard },
  { label: "Patient Management", path: "/patients", Icon: Users },
  { label: "Appointments", path: "/appointments", Icon: CalendarDays },
  { label: "OPD", path: "/opd", Icon: Stethoscope },
  { label: "IPD", path: "/ipd", Icon: Bed },
  { label: "Billings", path: "/billings", Icon: FileText },
  { label: "Radiology", path: "/radiology", Icon: FlaskConical },
  { label: "Laboratory", path: "/laboratory", Icon: Microscope },
  { label: "Reports", path: "/reports", Icon: ChartNoAxesColumn }
];
