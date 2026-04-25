"use client"

import { useApp } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Package, AlertTriangle, ShoppingCart } from "lucide-react"
import { toast } from "sonner"

export default function InventoryPage() {
  const { inventory, adjustStock } = useApp()

  const lowStock = inventory.filter((i) => i.stock <= i.minStock && i.stock > 0)
  const outOfStock = inventory.filter((i) => i.stock === 0)

  const reorder = (name: string, id: string) => {
    adjustStock(id, 200)
    toast.success(`Reorder placed for ${name}`, {
      description: "Requisition submitted to provincial depot. +200 units.",
    })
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
                .reduce((s, i) => s + i.stock * i.costPerUnit, 0)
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
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.stock} {item.unit} remaining • minimum {item.minStock}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => reorder(item.name, item.id)}>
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
                const isLow = item.stock <= item.minStock && item.stock > 0
                const expiringSoon =
                  item.expiryDate &&
                  new Date(item.expiryDate).getTime() - Date.now() < 120 * 24 * 60 * 60 * 1000
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{item.sku}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground capitalize">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.stock} {item.unit}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {item.minStock}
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
                      R{item.costPerUnit.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {item.stock === 0 ? (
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
