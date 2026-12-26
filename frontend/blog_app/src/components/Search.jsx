import { Magnifier, Xmark } from "@gravity-ui/icons";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePostStore } from "../store/usePostStore";

const Search = ({
  className,
  placeholder = "Search...",
  inputClassName,
  iconPosition,
  theme,
  variant = "page",
}) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const conSugerencias = variant === "suggestions";
  const { suggestionsRightBar, fetchSearchSuggestions } = usePostStore();

  useEffect(() => {
    const query = search.trim();
    if (!query) return;
    const timer = setTimeout(() => {
      if (conSugerencias) {
        fetchSearchSuggestions(query);
        setOpen(true);
      } else {
        navigate(`/search?q=${encodeURIComponent(query)}`, { replace: true });
      }
    }, conSugerencias ? 300 : 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (!conSugerencias) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [conSugerencias]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const query = search.trim();
    if (!query) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleSelect = () => {
    setOpen(false);
    setSearch("");
  };

  const { posts, authors, tags } = suggestionsRightBar;
  const panelAbierto = conSugerencias && open && search.trim().length > 0;
  const sinResultados =
    panelAbierto && !posts.length && !authors.length && !tags.length;

  const baseInput =
    "rounded-full pr-10 h-10 focus:outline-none w-full pl-8 p-2 cursor-pointer";

  const themeInput =
    theme === "dark"
      ? "bg-zinc-900 text-white border border-zinc-700 placeholder:text-gray-400 hover:bg-zinc-800"
      : "";

  return (
    <div ref={containerRef} className="relative flex-1 max-w-lg">
      <form
        onSubmit={handleSubmit}
        className={`hidden sm:flex h-10 text-xs sm:text-sm rounded-full ${className ?? ""}`}
      >
        <div className="relative flex items-center w-full">
          <div className="flex w-full">
            <Magnifier
              className={`absolute ${iconPosition} -translate-y-1/2 size-4 ${
                theme === "dark" ? "text-gray-500" : "text-zinc-400"
              }`}
            />
            <input
              type="text"
              value={search}
              placeholder={placeholder}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => conSugerencias && search.trim() && setOpen(true)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
              className={`${baseInput} ${inputClassName ?? themeInput}`}
            />
          </div>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setOpen(false);
                if (!conSugerencias) navigate("/");
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center"
            >
              <Xmark
                size="lg"
                className={`size-5 cursor-pointer ${
                  theme === "dark" ? "text-gray-400" : "text-zinc-500"
                }`}
              />
            </button>
          )}
        </div>
      </form>

      {panelAbierto && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
          {posts.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-xs font-semibold uppercase text-gray-500">
                Posts
              </p>
              {posts.map((p) => (
                <Link
                  key={p._id}
                  to={`/post/${p._id}`}
                  onClick={handleSelect}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-gray-100 dark:hover:bg-zinc-800"
                >
                  {p.coverImage && (
                    <img
                      src={p.coverImage}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium dark:text-white">
                      {p.title}
                    </p>
                    <p className="text-xs text-gray-500">{p.author?.name}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {authors.length > 0 && (
            <div className="mb-2">
              <p className="px-2 py-1 text-xs font-semibold uppercase text-gray-500">
                Autores
              </p>
              {authors.map((a) => (
                <Link
                  key={a._id}
                  to={`/author/${a._id}`}
                  onClick={handleSelect}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-gray-100 dark:hover:bg-zinc-800"
                >
                  {a.avatar && (
                    <img
                      src={a.avatar}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium dark:text-white">
                      {a.name}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {a.title || a.bio}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {tags.length > 0 && (
            <div>
              <p className="px-2 py-1 text-xs font-semibold uppercase text-gray-500">
                Etiquetas
              </p>
              {tags.map((t) => (
                <Link
                  key={t.name}
                  to={`/tag/${encodeURIComponent(t.name)}`}
                  onClick={handleSelect}
                  className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-gray-100 dark:hover:bg-zinc-800"
                >
                  <span className="text-sm font-medium dark:text-white">
                    #{t.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {t.count} {t.count === 1 ? "post" : "posts"}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {sinResultados && (
            <p className="px-2 py-3 text-sm text-gray-500">
              Sin resultados para “{search.trim()}”
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;