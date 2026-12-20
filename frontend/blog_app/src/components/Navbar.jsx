import { Link, NavLink, useNavigate } from "react-router-dom";
import Logo from "../assets/logo.png";
import LogoThemeDark from "../assets/logo_oscuro.png";
import {
  Bell,
  Moon,
  Sun,
  PencilToSquare,
  TrashBin,
  Check,
  BellSlash,
} from "@gravity-ui/icons";
import {
  Badge,
  Button,
  Dropdown,
  Separator,
  Switch,
  Avatar,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";
import { NAVBARITEMS, timeAgo } from "../utils";
import Search from "./Search";
import Profile from "./Profile";
import { useTheme } from "../store/useThemeStore";
import CreatePostModal from "./Modals/CreatePostModal";
import Image from "../components/Image";
import { useNotificationStore } from "../store/useNotificationStore";
import { useAuthStore } from "../store/useAuthStore";

const languages = [
  { id: "es", label: "ES" },
  { id: "en", label: "EN" },
];

const icons = {
  darkMode: {
    off: Moon,
    on: Sun,
    selectedControlClass: "",
  },
};

const Navbar = () => {
  const [language, setLanguage] = useState("es");

  const { theme, toggleDarkMode } = useTheme();
  const { user, loading } = useAuthStore();

  const navigate = useNavigate();
  const {
    fetchMyNotifications,
    deleteReadNotifications,
    notifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  const handleNotification = (key) => {
    const n = notifications.find((item) => item._id === key);
    if (!n) return;
    markAsRead(n._id);
    if (n.post?._id) navigate(`/post/${n.post._id}`);
  };

  useEffect(() => {
    if (user) fetchMyNotifications();
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav
      className={
        "top-0 z-50 border-b sticky border shadow-sm " +
        (theme === "dark"
          ? "bg-zinc-800 border-b-blue-200/10"
          : "bg-white border-gray-200")
      }
      style={{
        transition: "background-color 0.2s, border-color 0.2s",
      }}
    >
      <div className="mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 gap-4">
        {/* logo */}
        <Link
          to="/"
          className={`flex items-center gap-2 ${theme === "dark" ? "text-white" : "text-black"}`}
        >
          <Image
            src={theme === "light" ? Logo : LogoThemeDark}
            alt="Logo"
            className="h-10 w-12"
          />

          <p
            className={`font-extrabold text-3xl ${theme === "dark" ? "text-gray-300" : "text-gray-900"}`}
          >
            Filadelfia Blog
          </p>
        </Link>

        {/* search */}
        <Search
          theme={theme}
          iconPosition="top-1/2 left-2.5"
          className="bg-zinc-200/50 hover:bg-zinc-400/20 text-black placeholder:text-zinc-600 focus:bg-zinc-700/30 dark:text-white dark:bg-zinc-800 dark:border-zinc-700"
          placeholder="Search here..."
        />

        {/* navs */}

        <div
          className={`hidden md:flex items-center gap-6 text-sm ${
            theme === "dark" ? "text-gray-300" : "text-gray-600"
          }`}
        >
          {NAVBARITEMS.map((item) => {
            return (
              <NavLink
                key={item.label}
                to={item.path}
                className={({ isActive }) =>
                  `relative pb-1 after:absolute after:left-0 after:bottom-0 after:h-0.5 after:bg-blue-400 after:transition-all after:duration-300 ${
                    isActive
                      ? "after:w-full text-blue-500 dark:text-blue-400"
                      : `after:w-0 hover:after:w-full ${
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }`
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}
        </div>

        {/* language */}
        <div className="text-small flex h-5 items-center space-x-4">
          <Dropdown>
            <Dropdown.Trigger
              aria-label="Seleccionar idioma"
              className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                theme === "dark"
                  ? "bg-zinc-700 text-gray-300 hover:bg-zinc-600"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
              } shadow-none outline-none`}
            >
              <Icon icon="material-symbols:translate" className="size-5" />
            </Dropdown.Trigger>
            <Dropdown.Popover
              placement="bottom end"
              className={`w-16 min-w-16 max-w-16 rounded-xl md:min-w-16!
                ${theme === "dark" ? "bg-zinc-800" : "bg-white"}`}
            >
              <Dropdown.Menu
                aria-label="Idioma"
                selectionMode="single"
                selectedKeys={new Set([language])}
                onSelectionChange={(keys) => {
                  const next = keys.values().next().value;
                  if (next) setLanguage(String(next));
                }}
              >
                {languages.map((lang) => (
                  <Dropdown.Item
                    key={lang.id}
                    id={lang.id}
                    textValue={lang.label}
                    className={`justify-center px-0 text-center text-sm ${
                      theme === "dark"
                        ? "text-gray-300 bg-zinc-800"
                        : "text-gray-800 bg-white"
                    }`}
                  >
                    {lang.label}
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
          {/* switch theme */}
          <div className="flex mt-2 ml-auto">
            {Object.entries(icons).map(([key, value]) => (
              <Switch
                key={key}
                defaultSelected={theme === "dark"}
                onChange={toggleDarkMode}
                aria-label={key}
                size="md"
              >
                {({ isSelected }) => (
                  <Switch.Content>
                    <Switch.Control
                      className={isSelected ? value.selectedControlClass : ""}
                    >
                      <Switch.Thumb>
                        <Switch.Icon>
                          {isSelected ? (
                            <value.off className="size-3 text-inherit opacity-100" />
                          ) : (
                            <value.on className="size-3 text-inherit opacity-70" />
                          )}
                        </Switch.Icon>
                      </Switch.Thumb>
                    </Switch.Control>
                  </Switch.Content>
                )}
              </Switch>
            ))}
          </div>
          <Separator orientation="vertical" variant="secondary" />
          {/* notifications */}
          {loading ? (
            <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 animate-pulse" />
          ) : user ? (
            <>
              <div
                className={
                  theme === "dark"
                    ? "relative text-white"
                    : "relative text-black"
                }
              >
                <Dropdown>
                  <Dropdown.Trigger aria-label="Notificaciones">
                    <Badge.Anchor>
                      <Bell className="cursor-pointer h-6 w-6" />
                      {unreadCount > 0 && (
                        <Badge color="danger" size="sm" className="min-w-5 -top-1.5 -right-1 h-5 px-1 text-[10px]">
                          {unreadCount}
                        </Badge>
                      )}
                    </Badge.Anchor>
                  </Dropdown.Trigger>
                  <Dropdown.Popover placement="bottom end" className="w-105">
                    <div className="flex items-center px-4 py-3 justify-between">
                      <span className="font-bold">Notificaciones</span>
                      {unreadCount > 0 && (
                        <div className="flex items-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-green-500"
                            onPress={markAllAsRead}
                          >
                            <Check />
                            <span>Marcar todas</span>
                          </Button>
                        </div>
                      )}
                      {notifications.some((n) => n.isRead) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500"
                          onPress={deleteReadNotifications}
                        >
                          <TrashBin />
                          <span>Borrar leídas</span>
                        </Button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <div className="flex gap-1 items-center">                        
                        <p className="px-4 pb-4 text-sm flex mx-auto items-center gap-2 text-zinc-500">
                          <BellSlash/>
                          <span>No tienes notificaciones</span>
                        </p>
                      </div>
                    ) : (
                      <Dropdown.Menu
                        aria-label="Notificaciones"
                        onAction={handleNotification}
                      >
                        {notifications.map((n) => (
                          <Dropdown.Item
                            key={n._id}
                            id={n._id}
                            textValue={n.post?.title || "Notificación"}
                            className={
                              !n.isRead ? "bg-blue-500/10 mb-1" : "opacity-75"
                            }
                          >
                            <div className="flex items-center text-ellipsis w-full truncate gap-3 py-1">
                              <Avatar className="w-10 h-10 shrink-0">
                                <Avatar.Image
                                  alt={n.actor?.name}
                                  src={n.actor?.avatar}
                                />
                                <Avatar.Fallback
                                  className="bg-green-400 text-white"
                                  delayMs={600}
                                >
                                  {n.actor?.name?.trim()?.[0]?.toUpperCase()}
                                </Avatar.Fallback>
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm">
                                  <span className="font-bold">
                                    {n.actor?.name}
                                  </span>{" "}
                                  publicó un nuevo post
                                </span>
                                <span className="text-sm max-w-md text-muted truncate">
                                  {n.post?.title}
                                </span>
                                <span className="text-xs text-zinc-500">
                                  {timeAgo(n.createdAt)}
                                </span>
                              </div>
                              {!n.isRead && (
                                <span className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />
                              )}
                            </div>
                          </Dropdown.Item>
                        ))}
                      </Dropdown.Menu>
                    )}
                  </Dropdown.Popover>
                </Dropdown>
              </div>
              {/* profile */}
              <Profile
                theme={theme}
                user={user}
                src={user.avatar}
                className="text-lg bg-blue-400 text-white object-cover cursor-pointer"
              />
              {/* write */}
              {(user.role === "writer" || user.role === "admin") && (
                <CreatePostModal
                  nameButton="Write"
                  icon={<PencilToSquare />}
                  headerTitle="Create Post"
                  className={`px-1 py-0.5 text-lg cursor-pointer rounded-lg gap-1 flex items-center bg-transparent ${theme === "dark" ? "text-gray-300" : "text-black"}`}
                />
              )}
            </>
          ) : (
            <Button
              onClick={() => (window.location.href = "/login")}
              className="mr-0 text-white dark:bg-blue-400"
            >
              Sign In/ Sign Up
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
