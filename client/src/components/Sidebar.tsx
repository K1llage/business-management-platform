import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, CalendarDays, CreditCard } from "lucide-react";

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/clients",
    label: "Clienti",
    icon: Users,
  },
  {
    to: "/appointments",
    label: "Appuntamenti",
    icon: CalendarDays,
  },
  {
    to: "/payments",
    label: "Pagamenti",
    icon: CreditCard,
  },
];

const Sidebar = () => {
  return (
    <aside className="w-72 shrink-0 border-r border-slate-800 bg-slate-900/95 p-5">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white">Admin Panel</h2>
        <p className="text-sm text-slate-400 mt-1">Business Management Platform</p>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;