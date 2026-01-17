"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type DiscountCode = {
  code: string
  isUsed: boolean
  createdAt: string
  eligibleAtOrderCount: number
  usedAt?: string | null
  usedByOrderId?: string | null
}

type AdminStats = {
  orderCount: number
  itemsPurchasedCount: number
  totalPurchaseAmount: number
  totalDiscountAmount: number
  discountCodes: DiscountCode[]
}

type DiscountResponse = {
  generated: boolean
  reason?: string
  discount?: DiscountCode
  activeDiscount?: DiscountCode
}

// Backend endpoints for admin actions and stats.
const API_BASE = "http://localhost:9000"
// Keep loaders visible long enough to avoid flicker.
const MIN_ADMIN_LOADER_MS = 300

function getErrorMessage(error: any) {
  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    "Request failed."
  )
}

export default function AdminPanel() {
  const { toast } = useToast()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loadingStats, setLoadingStats] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [lastGenerateResult, setLastGenerateResult] = useState<DiscountResponse | null>(null)

  // Fetch current admin summary metrics.
  const fetchStats = async () => {
    setLoadingStats(true)
    const start = Date.now()
    try {
      const res = await axios.get<AdminStats>(`${API_BASE}/admin/stats`)
      setStats(res.data)
    } catch (error) {
      toast({
        title: "Failed to load stats",
        description: getErrorMessage(error),
        variant: "destructive",
      })
    } finally {
      const elapsed = Date.now() - start
      if (elapsed < MIN_ADMIN_LOADER_MS) {
        await new Promise((resolve) =>
          setTimeout(resolve, MIN_ADMIN_LOADER_MS - elapsed)
        )
      }
      setLoadingStats(false)
    }
  }

  // Trigger discount code generation and refresh stats.
  const generateDiscount = async () => {
    setGenerating(true)
    const start = Date.now()
    try {
      const res = await axios.post<DiscountResponse>(
        `${API_BASE}/admin/discount-code`,
        {}
      )
      setLastGenerateResult(res.data)
      toast({
        title: res.data.generated ? "Discount generated" : "No discount generated",
        description: res.data.generated
          ? res.data.discount?.code
          : res.data.reason || "Not eligible yet.",
      })
      await fetchStats()
    } catch (error) {
      toast({
        title: "Generation failed",
        description: getErrorMessage(error),
        variant: "destructive",
      })
    } finally {
      const elapsed = Date.now() - start
      if (elapsed < MIN_ADMIN_LOADER_MS) {
        await new Promise((resolve) =>
          setTimeout(resolve, MIN_ADMIN_LOADER_MS - elapsed)
        )
      }
      setGenerating(false)
    }
  }

  useEffect(() => {
    // Load stats once on mount.
    void fetchStats()
  }, [])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Admin Controls</CardTitle>
            <CardDescription>
              Generate discount codes and monitor order performance.
            </CardDescription>
          </div>
          <Button onClick={generateDiscount} disabled={generating}>
            {generating ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </span>
            ) : (
              "Generate Discount Code"
            )}
          </Button>
        </CardHeader>
        {lastGenerateResult && (
          <CardContent className="pt-0">
            <div className="rounded-lg border bg-muted/40 px-4 py-3 text-sm">
              {lastGenerateResult.generated ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    New code: <strong>{lastGenerateResult.discount?.code}</strong>
                  </span>
                  <Badge variant="secondary">Eligible at #{lastGenerateResult.discount?.eligibleAtOrderCount}</Badge>
                </div>
              ) : (
                <span>{lastGenerateResult.reason || "Not eligible yet."}</span>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
            <CardDescription>Live totals from admin stats.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Orders</span>
              <span>{stats?.orderCount ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Items Purchased</span>
              <span>{stats?.itemsPurchasedCount ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Purchase Amount</span>
              <span>${stats?.totalPurchaseAmount ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total Discount Amount</span>
              <span>${stats?.totalDiscountAmount ?? "—"}</span>
            </div>
            <Button variant="outline" onClick={fetchStats} disabled={loadingStats}>
              {loadingStats ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Refreshing...
                </span>
              ) : (
                "Refresh Stats"
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Discounts</CardTitle>
            <CardDescription>Overview of issued discount codes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!stats && (
              <p className="text-sm text-muted-foreground">
                Stats will appear once loaded.
              </p>
            )}
            {stats && stats.discountCodes.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No discount codes issued yet.
              </p>
            )}
            {stats && stats.discountCodes.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Eligible</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.discountCodes.map((code) => (
                    <TableRow key={code.code}>
                      <TableCell className="font-medium">{code.code}</TableCell>
                      <TableCell>
                        <Badge variant={code.isUsed ? "secondary" : "outline"}>
                          {code.isUsed ? "Used" : "Unused"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">#{code.eligibleAtOrderCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
