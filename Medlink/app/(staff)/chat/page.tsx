"use client"

import { useState, useRef, useEffect } from "react"
import { useApp } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Circle } from "lucide-react"
import { cn } from "@/lib/utils"

export default function ChatPage() {
  const { conversations, messages, users, currentUser, sendMessage } = useApp()
  const [activeId, setActiveId] = useState<string>(conversations[0]?.id || "")
  const [text, setText] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const conversation = conversations.find((c) => c.id === activeId)
  const convoMessages = messages.filter((m) => m.conversationId === activeId)

  useEffect(() => {
    // scroll to bottom on new message
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [convoMessages.length])

  const send = () => {
    if (!text.trim() || !currentUser) return
    sendMessage(activeId, text)
    setText("")
  }

  const userById = (id: string) => users.find((u) => u.id === id)

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <div className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold">Team Chat</h2>
          <p className="text-xs text-muted-foreground">Secure internal messaging</p>
        </div>
        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-1 p-2">
            {conversations.map((c) => {
              const last = messages.filter((m) => m.conversationId === c.id).slice(-1)[0]
              const unread = messages.filter(
                (m) => m.conversationId === c.id && !m.read && m.senderId !== currentUser?.id,
              ).length
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={cn(
                    "w-full rounded-md px-3 py-2 text-left text-sm transition-colors flex items-start gap-2",
                    activeId === c.id
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground hover:bg-accent/50",
                  )}
                >
                  <span className="text-muted-foreground mt-0.5">
                    {c.type === "direct" ? "@" : c.type === "group" ? "#" : ">"}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{c.title}</span>
                      {unread > 0 && (
                        <Badge variant="default" className="h-5 min-w-5 px-1.5 text-[10px]">
                          {unread}
                        </Badge>
                      )}
                    </span>
                    {last && (
                      <span className="block truncate text-xs text-muted-foreground mt-0.5">
                        {last.text}
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </ScrollArea>
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Circle className="w-2 h-2 fill-success text-success" />
            <span>12 online</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border bg-card">
          <h3 className="font-semibold">{conversation?.title}</h3>
          <p className="text-xs text-muted-foreground capitalize">{conversation?.type} conversation</p>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4 max-w-3xl">
            {convoMessages.map((msg, i) => {
              const prev = convoMessages[i - 1]
              const showAvatar = !prev || prev.senderId !== msg.senderId
              const sender = userById(msg.senderId)
              const isSelf = msg.senderId === currentUser?.id
              return (
                <div key={msg.id} className={cn("flex gap-3", isSelf && "flex-row-reverse")}>
                  <div className="w-9">
                    {showAvatar && (
                      <Avatar className="w-9 h-9">
                        <AvatarFallback
                          className={cn(
                            "text-xs",
                            isSelf ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
                          )}
                        >
                          {sender?.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2) || "?"}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                  <div className={cn("flex-1 min-w-0", isSelf && "text-right")}>
                    {showAvatar && (
                      <div
                        className={cn(
                          "flex items-baseline gap-2 mb-1",
                          isSelf && "justify-end",
                        )}
                      >
                        <span className="text-sm font-semibold">
                          {sender?.name || "Unknown"}
                        </span>
                        {sender && (
                          <Badge variant="outline" className="text-[10px] h-4 capitalize">
                            {sender.role}
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.timestamp).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    )}
                    <p
                      className={cn(
                        "text-sm leading-relaxed inline-block rounded-lg px-3 py-2",
                        isSelf ? "bg-primary text-primary-foreground" : "bg-muted",
                      )}
                    >
                      {msg.text}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex gap-2 max-w-3xl">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={`Message ${conversation?.title}`}
            />
            <Button onClick={send} disabled={!text.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
