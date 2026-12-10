"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AnalysisTextLinkIcon,
  ChevronDownIcon,
  DashboardSquare02Icon,
  GoogleDocIcon,
  InboxIcon,
  InternetIcon,
  Logout01Icon,
  NewsIcon,
  Settings01Icon,
  TagsIcon,
  UsersRoundIcon,
  XIcon,
} from "@hugeicons/core-free-icons";
import { motion, AnimatePresence } from "motion/react";
import Logo from "@workspace/ui/components/logo";
import { Button } from "@workspace/ui/components/button";
import { Separator } from "@workspace/ui/components/separator";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar";
import { cn } from "@workspace/ui/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import { useGetProfile } from "@/hooks/use-auth";
import { useActiveTeam } from "@/hooks/use-active-team";
import { useTeamSubscription } from "@/hooks/use-team-billing";
import { TeamSwitcher } from "./team-switcher";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { useSelectedLayoutSegments } from "next/navigation";
import api from "@workspace/axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  children?: { label: string; href: string; danger?: boolean }[];
}

interface AppSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AppSidebar({
  isOpen = false,
  onClose = () => {},
}: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const segments = useSelectedLayoutSegments();
  const { data: profileData, isLoading: profileLoading } = useGetProfile();
  const { activeTeam, isLoading: teamsLoading } = useActiveTeam();
  const { data: teamBilling, isLoading: billingLoading } = useTeamSubscription(
    activeTeam?.id ?? "",
  );
  const displayedPlan = teamBilling?.plan.name ?? "Free";
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const isNewsletterRoute =
    segments[0] === "newsletters" && !!segments[1] && segments[1] !== "new";
  const newsletterSlug = isNewsletterRoute ? segments[1] : null;
  const isSettingsRoute = isNewsletterRoute && segments[2] === "settings";
  const [settingsOpen, setSettingsOpen] = React.useState(isSettingsRoute);

  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement>(null);

  // Click-outside-to-close. Needed now that the menu is click-toggled
  // rather than hover-toggled (see the onClick below for why) — hover had
  // this for free via onMouseLeave.
  React.useEffect(() => {
    if (!isUserMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!userMenuRef.current?.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isUserMenuOpen]);

  // Close the mobile drawer whenever the route changes.
  React.useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const mainNavItems: NavItem[] = [
    {
      label: "Newsletters",
      href: "/newsletters",
      icon: <HugeiconsIcon icon={NewsIcon} className="w-4 h-4" />,
    },
    {
      label: "Domains",
      href: "/domains",
      icon: <HugeiconsIcon icon={InternetIcon} className="w-4 h-4" />,
    },
    {
      label: "Settings",
      href: "/settings",
      icon: <HugeiconsIcon icon={Settings01Icon} className="w-4 h-4" />,
    },
    {
      label: "Docs",
      href: "/docs",
      icon: <HugeiconsIcon icon={GoogleDocIcon} className="w-4 h-4" />,
    },
  ];

  const newsletterNavItems: NavItem[] = newsletterSlug
    ? [
        {
          label: "Overview",
          href: `/newsletters/${newsletterSlug}`,
          icon: (
            <HugeiconsIcon icon={DashboardSquare02Icon} className="w-4 h-4" />
          ),
        },
        {
          label: "Posts",
          href: `/newsletters/${newsletterSlug}/posts`,
          icon: <HugeiconsIcon icon={InboxIcon} className="w-4 h-4" />,
        },
        {
          label: "Analytics",
          href: `/newsletters/${newsletterSlug}/analytics`,
          icon: (
            <HugeiconsIcon icon={AnalysisTextLinkIcon} className="w-4 h-4" />
          ),
        },
        {
          label: "Subscribers",
          href: `/newsletters/${newsletterSlug}/subscribers`,
          icon: <HugeiconsIcon icon={UsersRoundIcon} className="w-4 h-4" />,
        },
        {
          label: "Segments",
          href: `/newsletters/${newsletterSlug}/segments`,
          icon: <HugeiconsIcon icon={TagsIcon} className="w-4 h-4" />,
        },
        {
          label: "Domains",
          href: `/newsletters/${newsletterSlug}/domains`,
          icon: <HugeiconsIcon icon={InternetIcon} className="w-4 h-4" />,
        },
        {
          label: "Settings",
          href: `/newsletters/${newsletterSlug}/settings`,
          icon: <HugeiconsIcon icon={Settings01Icon} className="w-4 h-4" />,
          children: [
            {
              label: "General",
              href: `/newsletters/${newsletterSlug}/settings`,
            },
            {
              label: "Sending",
              href: `/newsletters/${newsletterSlug}/settings/sending`,
            },
            {
              label: "Welcome Email",
              href: `/newsletters/${newsletterSlug}/settings/welcome-email`,
            },
            {
              label: "Tracking",
              href: `/newsletters/${newsletterSlug}/settings/tracking`,
            },
            {
              label: "Branding",
              href: `/newsletters/${newsletterSlug}/settings/branding`,
            },
            {
              label: "API Keys",
              href: `/newsletters/${newsletterSlug}/settings/api-keys`,
            },
            {
              label: "Team",
              href: `/newsletters/${newsletterSlug}/settings/team`,
            },
            {
              label: "Danger Zone",
              href: `/newsletters/${newsletterSlug}/settings/danger`,
              danger: true,
            },
          ],
        },
      ]
    : [];

  const navItems = isNewsletterRoute ? newsletterNavItems : mainNavItems;

  const isActive = (href: string) => {
    if (isNewsletterRoute) {
      // Special handling for segments - both list and detail pages
      if (href.includes("/segments")) {
        return pathname.includes("/segments");
      }
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        // dvh, not vh — iOS Chrome/Safari size 100vh against the viewport
        // with the address bar hidden, so a `fixed` element pinned to
        // top:0 with height:100vh extends past the bottom of what's
        // actually visible whenever that bar is showing (the normal
        // state). The user section at the bottom of this flex column
        // ends up rendered off-screen — pinch-zooming out is what
        // revealed it, by shrinking the page relative to the visual
        // viewport. dvh tracks the real, current visible height instead.
        "h-dvh bg-background border-r border-border flex flex-col transition-all duration-300 ease-out",
        // Mobile: fixed off-canvas drawer, slides in over the content.
        "fixed inset-y-0 left-0 z-50 w-72 -translate-x-full",
        isOpen && "translate-x-0",
        // Desktop: back in normal flex flow — width alone pushes the
        // content over, no separate margin to keep in sync.
        "md:static md:inset-auto md:translate-x-0 md:z-auto",
        isCollapsed ? "md:w-16" : "md:w-64",
      )}
    >
      {/* Logo Section */}
      <div className="px-4 py-3.5 flex items-center justify-between">
        {!isCollapsed && (
          <Link href="/newsletters" className="flex items-center gap-2">
            <Logo />
          </Link>
        )}
        <div className="flex items-center gap-1 ml-auto">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 md:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <HugeiconsIcon icon={XIcon} className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hidden md:inline-flex"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <HugeiconsIcon
              icon={ChevronDownIcon}
              className={cn(
                "w-4 h-4 transition-transform duration-300",
                isCollapsed ? "rotate-90" : "-rotate-90",
              )}
            />
          </Button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="px-3 pb-3">
          <React.Suspense fallback={null}>
            <TeamSwitcher />
          </React.Suspense>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const hasChildren = !!item.children?.length;
          const isParentActive = hasChildren
            ? item.children!.some((c) => pathname === c.href)
            : isActive(item.href);
          const isExpanded = hasChildren && (settingsOpen || isParentActive);

          const link = (
            <Link
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                isParentActive && !hasChildren
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted",
                hasChildren && isParentActive && "text-foreground bg-muted",
              )}
            >
              <div className="flex-shrink-0">{item.icon}</div>
              {!isCollapsed && (
                <>
                  <span className="text-sm font-medium flex-1">
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                  {hasChildren && (
                    <HugeiconsIcon
                      icon={ChevronDownIcon}
                      className={cn(
                        "w-3.5 h-3.5 transition-transform duration-200",
                        isExpanded ? "rotate-180" : "",
                      )}
                    />
                  )}
                </>
              )}
            </Link>
          );

          const parentEl = hasChildren ? (
            <div
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer",
                isParentActive
                  ? "text-foreground bg-muted"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted",
              )}
              onClick={() => setSettingsOpen((o) => !o)}
            >
              <div className="flex-shrink-0">{item.icon}</div>
              {!isCollapsed && (
                <>
                  <span className="text-sm font-medium flex-1">
                    {item.label}
                  </span>
                  <HugeiconsIcon
                    icon={ChevronDownIcon}
                    className={cn(
                      "w-3.5 h-3.5 transition-transform duration-200",
                      isExpanded ? "rotate-180" : "",
                    )}
                  />
                </>
              )}
            </div>
          ) : null;

          return (
            <motion.div
              key={item.href}
              whileHover={hasChildren ? undefined : { x: 4 }}
            >
              {isCollapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{item.label}</TooltipContent>
                </Tooltip>
              ) : hasChildren ? (
                <div>
                  {parentEl}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-0.5 ml-3 pl-3 border-l border-border space-y-0.5 py-0.5">
                          {item.children!.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={cn(
                                "block px-2 py-1.5 text-sm rounded-md transition-colors",
                                pathname === child.href
                                  ? "bg-primary text-primary-foreground font-medium"
                                  : child.danger
                                    ? "text-destructive hover:bg-destructive/10"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                              )}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                link
              )}
            </motion.div>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="p-3 space-y-3">
        <div className="relative" ref={userMenuRef}>
          {profileLoading || teamsLoading || billingLoading ? (
            <div className="flex items-center gap-3 px-3">
              <Skeleton className="w-8 h-8 rounded-lg flex-shrink-0" />
              {!isCollapsed && <Skeleton className="h-3 flex-1 rounded" />}
            </div>
          ) : (
            <>
              <button
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage
                    className="rounded-lg"
                    src={`https://avatar.idolo.dev/${profileData?.email}`}
                    alt="user-avatar"
                  />
                  <AvatarFallback>L</AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-xs font-medium truncate text-foreground">
                      {profileData?.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {displayedPlan}
                    </p>
                  </div>
                )}
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      "absolute bottom-full left-0 right-0 mb-2 bg-popover border border-border rounded-lg shadow-lg overflow-hidden z-50",
                      isCollapsed && "left-auto right-auto w-48",
                    )}
                  >
                    <Link
                      href="/settings"
                      className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted transition-colors text-foreground"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <HugeiconsIcon
                        icon={Settings01Icon}
                        className="w-4 h-4"
                      />
                      Settings
                    </Link>
                    <Separator className="my-1" />
                    <p
                      className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-destructive/10 transition-colors text-destructive"
                      onClick={async () => {
                        try {
                          await api.post("/auth/logout");
                          toast.success("Signout Successful");
                          router.push("/login");
                        } catch (error) {
                          toast.error(
                            error instanceof Error
                              ? error.message
                              : "Failed to Logout",
                          );
                        }
                        setIsUserMenuOpen(false);
                      }}
                    >
                      <HugeiconsIcon icon={Logout01Icon} className="w-4 h-4" />
                      Logout
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
