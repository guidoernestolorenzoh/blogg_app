// Sidebar fijo, menos ancho, y debajo del Navbar (Navbar z-index mayor)

import { useState } from "react";
import { SIDEBARITEMS } from "../utils";
import cn from "clsx";
import { NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../store/useThemeStore";
import { Button } from "@heroui/react";
import { ArrowRightFromSquare } from "@gravity-ui/icons";
import { useAuthStore } from "../store/useAuthStore";

const SIDEBAR_WIDTH = 68;
const SIDEBAR_EXPANDED_WIDTH = 300;

const ACTIVE_COLOR = "bg-blue-500 text-white dark:bg-blue-400";

const Sidebar = () => {
  const { theme } = useTheme();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={`
                fixed top-0 left-0 h-full bg-white shrink-0 text-black shadow-md flex flex-col pt-24 z-30 transition-all duration-200 dark:bg-[#27272a]  
                
            `}
      style={{
        width: hovered ? `${SIDEBAR_EXPANDED_WIDTH}px` : `${SIDEBAR_WIDTH}px`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Espacio arriba para el Navbar, que debe ser de z-40 o superior */}
      <nav className={cn(`flex flex-col gap-1`, hovered ? "px-4" : "px-2")}>
        {SIDEBARITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            title={item.label}
            className={({ isActive }) =>
              `flex items-center rounded-xl py-3 px-2 my-1 font-semibold transition-colors ${
                hovered ? "pl-3" : "justify-center"
              } ${
                isActive
                  ? ACTIVE_COLOR
                  : `text-foreground hover:bg-gray-300/40 dark:hover:bg-gray-700/80 ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`
              }`
            }
          >
            {item.icon && typeof item.icon === "function" && (
              <item.icon className="w-6 h-6 shrink-0" />
            )}
            <span
              className={`ml-3 whitespace-nowrap transition-opacity duration-200 truncate ${
                hovered ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
              style={{
                width: hovered ? "auto" : 0,
                display: hovered ? "inline" : "none",
              }}
            >
              {item.label}
            </span>
          </NavLink>
        ))}
       
      </nav>
      {user && (
        <div className={cn("mt-auto pb-4", hovered ? "px-4" : "px-2")}>
          <Button
            variant="ghost"
            onPress={handleLogout}
            title="Log out"
            className={`flex w-full items-center rounded-xl py-3 px-2 font-semibold text-red-500 hover:bg-red-500/10 ${
              hovered ? "pl-3 justify-start" : "justify-center"
            }`}
          >
            <ArrowRightFromSquare className="w-6 h-6 shrink-0" />
            <span
              className={`ml-3 text-lg font-extrabold whitespace-nowrap truncate ${
                hovered ? "opacity-100" : "hidden"
              }`}
            >
              Log out
            </span>
          </Button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
// if (item.label === "Log out") {
//       logout();
//     }
