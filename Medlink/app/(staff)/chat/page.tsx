"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Circle } from "lucide-react"
import { cn } from "@/lib/utils"
import { apiRequest } from "@/lib/api-client"
import { useAuth } from "@/lib/store"
import { toast } from "sonner"

type MessageItem = {
  id: number
  senderId: number
  senderName: string
  recipientId: number
  recipientName: string
  content: string
  isRead: boolean
  createdAt: string
}

export default function ChatPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<MessageItem[]>([])
  const [activePeerId, setActivePeerId] = useState<number | null>(null)
  const [text, setText] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const currentUserId = Number(user?.id ?? 0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await apiRequest<MessageItem[]>("/api/messages?limit=200")
        if (!cancelled) setMessages(data ?? [])
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load messages"
        toast.error("Failed to load messages", { description: msg })
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const conversations = useMemo(() => {
    const map = new Map<number, { peerId: number; peerName: string; lastAt: string }>()
    for (const m of messages) {
      const peerId = m.senderId === currentUserId ? m.recipientId : m.senderId
      const peerName = m.senderId === currentUserId ? m.recipientName : m.senderName
      const prev = map.get(peerId)
      if (!prev || new Date(m.createdAt) > new Date(prev.lastAt)) {
        map.set(peerId, { peerId, peerName, lastAt: m.createdAt })
      }
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime())
  }, [messages, currentUserId])

  useEffect(() => {
    if (!activePeerId && conversations.length) setActivePeerId(conversations[0].peerId)
  }, [activePeerId, conversations])

  const convoMessages = messages
    .filter((m) => {
      if (!activePeerId) return false
      return (
        (m.senderId === currentUserId && m.recipientId === activePeerId) ||
        (m.senderId === activePeerId && m.recipientId === currentUserId)
      )
    })
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  useEffect(() => {
    // scroll to bottom on new message
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [convoMessages.length])

  const send = async () => {
    if (!text.trim() || !activePeerId) return
    try {
      await apiRequest("/api/messages", {
        method: "POST",
        body: {
          recipientId: activePeerId,
          content: text.trim(),
          messageType: "Text",
          priority: "Medium",
          category: "Other",
          appointmentId: null,
        },
      })
      const data = await apiRequest<MessageItem[]>("/api/messages?limit=200")
      setMessages(data ?? [])
      setText("")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send message"
      toast.error("Failed to send message", { description: msg })
    }
  }

  const activeConversation = conversations.find((c) => c.peerId === activePeerId)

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
              const convo = messages
                .filter((m) => {
                  const peerId = m.senderId === currentUserId ? m.recipientId : m.senderId
                  return peerId === c.peerId
                })
                .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
              const last = convo[convo.length - 1]
              const unread = convo.filter((m) => !m.isRead && m.senderId !== currentUserId).length
              return (
                <button
                  key={c.peerId}
                  onClick={() => setActivePeerId(c.peerId)}
                  className={cn(
                    "w-full rounded-md px-3 py-2 text-left text-sm transition-colors flex items-start gap-2",
                    activePeerId === c.peerId
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground hover:bg-accent/50",
                  )}
                >
                  <span className="text-muted-foreground mt-0.5">
                    @
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{c.peerName}</span>
                      {unread > 0 && (
                        <Badge variant="default" className="h-5 min-w-5 px-1.5 text-[10px]">
                          {unread}
                        </Badge>
                      )}
                    </span>
                    {last && (
                      <span className="block truncate text-xs text-muted-foreground mt-0.5">
                        {last.content}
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
          <h3 className="font-semibold">{activeConversation?.peerName || "No conversation selected"}</h3>
          <p className="text-xs text-muted-foreground capitalize">Direct conversation</p>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
          <div className="flex flex-col gap-4 max-w-3xl">
            {convoMessages.map((msg, i) => {
              const prev = convoMessages[i - 1]
              const showAvatar = !prev || prev.senderId !== msg.senderId
              const isSelf = msg.senderId === currentUserId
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
                          {(isSelf ? user?.name ?? "You" : msg.senderName ?? "User")
                            .split(" ")
                            .map((n: string) => n[0] ?? "")
                            .filter(Boolean)
                            .join("")
                            .slice(0, 2) || (isSelf ? "ME" : "??")}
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
                          {isSelf ? user?.name || "You" : msg.senderName}
                        </span>
                        <Badge variant="outline" className="text-[10px] h-4 capitalize">
                          {isSelf ? user?.role || "staff" : "staff"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.createdAt).toLocaleTimeString("en-US", {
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
                      {msg.content}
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
              placeholder={`Message ${activeConversation?.peerName || "..."}`}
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