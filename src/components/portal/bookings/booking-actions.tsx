"use client";

import Link from "next/link";
import { CalendarX2, DoorOpen, LogIn, UserRound } from "lucide-react";
import { AsyncAction } from "@/components/portal/async-action";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BookingRow } from "./types";

export function hasRowActions(row: BookingRow, isPartner: boolean): boolean {
  if (row.status === "upcoming") return true;
  if (row.status === "in-gym" && isPartner) return true;
  return Boolean(row.member);
}

export function BookingActions({
  row,
  isPartner,
  canCancel,
  cancelLabel = "icon",
  profile = "icon",
  block = false,
  className,
}: {
  row: BookingRow;
  isPartner: boolean;
  canCancel: boolean;
  cancelLabel?: "text" | "icon";
  profile?: "icon" | "label" | "none";
  block?: boolean;
  className?: string;
}) {
  const { booking, status, member } = row;
  const portalAction = {
    action: "bookings.checkInOut",
    input: { bookingId: booking.id, qrCode: booking.qrCode ?? "" },
  };

  const items = [];

  if (status === "upcoming") {
    items.push(
      <AsyncAction
        key="check-in"
        portalAction={portalAction}
        label={isPartner ? "Check in" : "Partner only"}
        pendingLabel="Checking…"
        icon={<LogIn className="size-3.5" />}
        variant={isPartner ? "default" : "secondary"}
        size="sm"
        disabled={!isPartner}
        className={cn(block && "flex-1")}
        title={
          isPartner
            ? "Verify the member at the gate using this booking's QR pass"
            : "Gate verification is limited to the facility partner account"
        }
      />,
    );
  }

  if (status === "in-gym" && isPartner) {
    items.push(
      <AsyncAction
        key="check-out"
        portalAction={portalAction}
        label="Check out"
        pendingLabel="Checking…"
        icon={<DoorOpen className="size-3.5" />}
        variant="outline"
        size="sm"
        className={cn(block && "flex-1")}
      />,
    );
  }

  if (status === "upcoming" && canCancel) {
    items.push(
      <AsyncAction
        key="cancel"
        portalAction={{ action: "bookings.cancel", input: { bookingId: booking.id } }}
        label={
          cancelLabel === "text" ? (
            "Cancel"
          ) : (
            <span className="sr-only">Cancel booking</span>
          )
        }
        icon={<CalendarX2 className="size-3.5" />}
        variant="ghost"
        size={cancelLabel === "text" ? "sm" : "icon-sm"}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        confirmText="Cancel this booking and refund its credits to the member?"
        title="Cancel booking and refund credits"
      />,
    );
  }

  if (member && profile !== "none") {
    const href = `/app/members/view?id=${member.id}`;
    if (profile === "label") {
      items.push(
        <Button
          key="profile"
          asChild
          variant="outline"
          size="sm"
          className={cn(block && "flex-1")}
        >
          <Link href={href}>
            <UserRound className="size-3.5" />
            View member
          </Link>
        </Button>,
      );
    } else {
      items.push(
        <Button
          key="profile"
          asChild
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground hover:text-foreground"
          title="Open member profile"
          aria-label="Open member profile"
        >
          <Link href={href}>
            <UserRound className="size-3.5" />
          </Link>
        </Button>,
      );
    }
  }

  if (items.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", block && "w-full", className)}>
      {items}
    </div>
  );
}
