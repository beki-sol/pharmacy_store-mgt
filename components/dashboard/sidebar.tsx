"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  ArrowRightLeft,
  PackageOpen,
  Users,
  Store,
  Truck,
  Tags
} from "lucide-react";

const links = [
  {
    href: "/",
    label: "Overview",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"],
  },
  {
    href: "/transfers",
    label: "Transfers",
    icon: ArrowRightLeft,
    roles: ["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"],
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: PackageOpen,
    roles: ["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"],
  },
  {
    href: "/suppliers",
    label: "Suppliers",
    icon: Truck,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/stores",
    label: "Stores",
    icon: Store,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/users",
    label: "Users",
    icon: Users,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/drugs",
    label: "drugs",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"],
  },
  { href: "/categories", 
    label: "Categories", 
    icon: Tags, 
    roles: ["SUPER_ADMIN", "STORE_MANAGER"] },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || "PHARMACIST";

  return (
    <aside className="hidden md:flex w-64 border-r bg-background flex-col p-4 space-y-2">
      <div className="mb-6 font-bold text-xl text-primary">PharmaMS</div>
      {links
        .filter((link) => link.roles.includes(userRole))
        .map((link) => (
          <Link href={link.href} key={link.href}>
            <Button
              variant={pathname === link.href ? "secondary" : "ghost"}
              className="w-full justify-start gap-2"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Button>
          </Link>
        ))}
    </aside>
  );
}