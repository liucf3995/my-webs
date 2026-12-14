import { useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { getRateLimit, subscribeRateLimit } from "@/api/github"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { RateLimitInfo } from "@/types/github"

const TOKEN_KEY = "github_token"

export function RateLimitBadge() {
  const queryClient = useQueryClient()
  const [info, setInfo] = useState<RateLimitInfo | null>(() => getRateLimit())
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) ?? "")

  useEffect(() => {
    return subscribeRateLimit(setInfo)
  }, [])

  const low = info !== null && info.remaining < 10

  function handleSave(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = token.trim()
    if (trimmed) {
      localStorage.setItem(TOKEN_KEY, trimmed)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
    setOpen(false)
    queryClient.invalidateQueries()
  }

  function handleClear() {
    localStorage.removeItem(TOKEN_KEY)
    setToken("")
    setOpen(false)
    queryClient.invalidateQueries()
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="cursor-pointer">
        <Badge variant={low ? "destructive" : "secondary"}>
          {info ? `API: ${info.remaining} / ${info.limit}` : "API: --"}
        </Badge>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>GitHub Token 设置</DialogTitle>
            <DialogDescription>
              可选配置。Token 只保存在当前浏览器的 localStorage 中，配置后限流配额可提升至 5000 次/小时。
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <Input
              type="password"
              placeholder="ghp_... 或 github_pat_..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClear}>
                清除 Token
              </Button>
              <Button type="submit">保存</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
