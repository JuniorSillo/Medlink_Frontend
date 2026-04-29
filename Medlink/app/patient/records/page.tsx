"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  DollarSign,
  FileText,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api-client"
import { useAuth } from "@/lib/store"

type InvoiceItem = {
  id: number
  invoiceNumber: string
  service: string
  amount: number
  status: string
  invoiceDate: string
  dueDate: string
}

type InvoiceListResponse = {
  items: InvoiceItem[]
}

export default function PortalBillingPage() {
  const { user } = useAuth()
  const patientId = user?.patientId ? Number(user.patientId) : null

  const [loading, setLoading] = useState(true)
  const [invoices, setInvoices] = useState<InvoiceItem[]>([])
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null)
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    if (!patientId) return
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const res = await apiRequest<InvoiceListResponse>(
          `/api/invoices?patientId=${patientId}&page=1&limit=100`,
        )
        if (!cancelled) setInvoices(res.items ?? [])
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load invoices"
        toast.error("Failed to load invoices", { description: msg })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [patientId])

  const pendingAmount = useMemo(
    () =>
      invoices
        .filter((inv) => {
          const s = inv.status.toLowerCase()
          return s === "pending" || s === "overdue"
        })
        .reduce((sum, inv) => sum + inv.amount, 0),
    [invoices],
  )

  const handlePayment = async () => {
    if (!selectedInvoice) return
    setPaying(true)
    try {
      await apiRequest(`/api/invoices/${selectedInvoice.id}/pay`, {
        method: "POST",
        body: { paymentMethod: "Card", reference: "PATIENT_PORTAL" },
      })
      toast.success("Payment processed successfully")
      setIsPaymentOpen(false)
      setSelectedInvoice(null)
      if (!patientId) return
      const res = await apiRequest<InvoiceListResponse>(`/api/invoices?patientId=${patientId}&page=1&limit=100`)
      setInvoices(res.items ?? [])
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Payment failed"
      toast.error("Payment failed", { description: msg })
    } finally {
      setPaying(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-success/10 text-success">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Paid
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-warning/10 text-warning">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        )
      case "overdue":
        return (
          <Badge variant="destructive">
            <AlertCircle className="mr-1 h-3 w-3" />
            Overdue
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const handleDownload = async (invoiceId: number) => {
    try {
      const res = await apiRequest<{ downloadUrl: string }>(`/api/invoices/${invoiceId}/download`)
      if (!res.downloadUrl) {
        toast.error("Download link unavailable")
        return
      }
      window.open(res.downloadUrl, "_blank", "noopener,noreferrer")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to download invoice"
      toast.error("Failed to download invoice", { description: msg })
    }
  }

  if (!patientId) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Billing & Payments</h1>
          <p className="text-muted-foreground">Manage your invoices and payment methods</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-warning/10 p-3">
                <DollarSign className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Outstanding Balance</p>
                <p className="text-2xl font-bold">R{pendingAmount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-success/10 p-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paid This Year</p>
                <p className="text-2xl font-bold">
                  R{invoices
                    .filter((inv) => inv.status.toLowerCase() === "paid")
                    .reduce((sum, inv) => sum + inv.amount, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-primary/10 p-3">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Invoices</p>
                <p className="text-2xl font-bold">{invoices.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Invoices</CardTitle>
          <CardDescription>View and pay your medical bills</CardDescription>
        </CardHeader>
        <CardContent>
          {loading && <p className="text-sm text-muted-foreground">Loading invoices...</p>}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-32"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                  <TableCell>{invoice.service}</TableCell>
                  <TableCell>{new Date(invoice.invoiceDate).toLocaleDateString("en-ZA")}</TableCell>
                  <TableCell>{new Date(invoice.dueDate).toLocaleDateString("en-ZA")}</TableCell>
                  <TableCell className="text-right font-medium">R{invoice.amount}</TableCell>
                  <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {invoice.status.toLowerCase() !== "paid" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedInvoice(invoice)
                            setIsPaymentOpen(true)
                          }}
                        >
                          Pay
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleDownload(invoice.id)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!loading && invoices.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No invoices found.</p>}
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make Payment</DialogTitle>
            <DialogDescription>
              Pay invoice {selectedInvoice?.invoiceNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{selectedInvoice.service}</p>
                    <p className="text-sm text-muted-foreground">
                      Due: {new Date(selectedInvoice.dueDate).toLocaleDateString("en-ZA")}
                    </p>
                  </div>
                  <p className="text-xl font-bold">R{selectedInvoice.amount}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePayment} disabled={paying}>
              {paying ? "Processing..." : `Pay R${selectedInvoice?.amount ?? 0}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}