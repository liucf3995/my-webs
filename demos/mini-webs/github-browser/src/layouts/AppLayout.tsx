import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { RateLimitBadge } from "@/components/RateLimitBadge"
import { Input } from "@/components/ui/input"

const links = [
  { to: "/search", label: "搜索" },
  { to: "/users/facebook", label: "facebook" },
  { to: "/repos/facebook/react", label: "facebook/react" },
]

export function AppLayout() {
  const navigate = useNavigate()
  const [jump, setJump] = useState("")

  function handleJump(event: React.FormEvent) {
    event.preventDefault()
    const target = jump.trim().replace(/^\/+|\/+$/g, "")
    if (!target) return
    const parts = target.split("/").filter(Boolean)
    if (parts.length >= 2) {
      navigate(`/repos/${parts[0]}/${parts[1]}`)
    } else {
      navigate(`/users/${parts[0]}`)
    }
    setJump("")
  }

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center gap-4 border-b px-6 py-3">
        <NavLink to="/search" className="font-semibold">
          GitHub Browser
        </NavLink>
        <nav className="flex gap-3 text-sm">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "text-foreground" : "text-muted-foreground"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <form onSubmit={handleJump}>
            <Input
              className="h-8 w-48 text-xs"
              placeholder="跳转：user 或 owner/repo"
              value={jump}
              onChange={(e) => setJump(e.target.value)}
            />
          </form>
          <RateLimitBadge />
        </div>
      </header>

      <main className="p-6">
        <Outlet />
      </main>
    </div>
  )
}
