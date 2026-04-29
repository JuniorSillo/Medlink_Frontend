"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Package, AlertTriangle, ShoppingCart } from "lucide-react"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api-client"

type InventoryItem = {
  id: number
  itemName: string
  category?: string | null
  quantity: number
  minimumThreshold: number
  expiryDate?: string | null
  unitPrice?: number | null
  isLowStock: boolean
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await apiRequest<InventoryItem[]>("/api/inventory")
        if (!cancelled) setInventory(data ?? [])
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const lowStock = inventory.filter((i) => i.quantity <= i.minimumThreshold && i.quantity > 0)
  const outOfStock = inventory.filter((i) => i.quantity === 0)

  const reorder = async (name: string, id: number) => {
    try {
      await apiRequest(`/api/inventory/${id}/reorder`, { method: "POST", body: { quantityRequested: 200 } })
      const data = await apiRequest<InventoryItem[]>("/api/inventory")
      setInventory(data ?? [])
      toast.success(`Reorder placed for ${name}`, {
        description: "Requisition submitted. +200 units requested.",
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to place reorder"
      toast.error("Failed to place reorder", { description: msg })
    }
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Pharmacy & Inventory</h1>
        <p className="text-muted-foreground mt-1">
          Stock levels, reorder alerts, and expiry monitoring
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" /> SKUs
            </CardDescription>
            <CardTitle className="text-3xl">{inventory.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Low Stock</CardDescription>
            <CardTitle className="text-3xl text-amber-600">{lowStock.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Out of Stock</CardDescription>
            <CardTitle className="text-3xl text-destructive">{outOfStock.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Value</CardDescription>
            <CardTitle className="text-3xl">
              R
              {inventory
                .reduce((s, i) => s + i.quantity * Number(i.unitPrice ?? 0), 0)
                .toLocaleString("en-ZA", { maximumFractionDigits: 0 })}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {lowStock.length > 0 && (
        <Card className="mb-6 border-amber-500/30 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-500">
              <AlertTriangle className="w-5 h-5" />
              Reorder Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {lowStock.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-card p-3"
                >
                  <div>
                      <p className="font-medium">{item.itemName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.quantity} remaining • minimum {item.minimumThreshold}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => reorder(item.itemName, item.id)}>
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Reorder
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Stock</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Min</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead className="text-right">Unit Cost</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => {
                const isLow = item.quantity <= item.minimumThreshold && item.quantity > 0
                const expiringSoon =
                  item.expiryDate &&
                  new Date(item.expiryDate).getTime() - Date.now() < 120 * 24 * 60 * 60 * 1000
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-medium">{item.itemName}</p>
                      <p className="text-xs text-muted-foreground font-mono">ID {item.id}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground capitalize">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {item.minimumThreshold}
                    </TableCell>
                    <TableCell className="text-sm">
                      {item.expiryDate ? (
                        <span
                          className={
                            expiringSoon
                              ? "text-amber-600 font-medium"
                              : "text-muted-foreground"
                          }
                        >
                          {new Date(item.expiryDate).toLocaleDateString()}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      R{Number(item.unitPrice ?? 0).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {item.quantity === 0 ? (
                        <Badge variant="destructive">Out</Badge>
                      ) : isLow ? (
                        <Badge className="bg-amber-500 text-white hover:bg-amber-500">Low</Badge>
                      ) : (
                        <Badge variant="secondary">OK</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}


