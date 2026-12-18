"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Heart, Menu, Phone, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "./cart";
import { useWishlist } from "./wishlist";
import { SearchModal } from "./search-modal";
import { MobileNav } from "./mobile-nav";
import { useToast } from "../toast";
import { Logo } from "@/components/logo";

type NavCategory = { name: string; slug: string; showInMenu?: boolean };
type Promo = { show: boolean; text: string; code: string };
export type MenuText = { shopAll: string; sale: string; account: string; track: string; help: string; searchHint: string; searchIdeas: string; home: string; contact: string; call: string; cart: string };

export function Header({ categories, promo, userName, menuText, phone = "" }: { categories: NavCategory[]; promo: Promo; userName: string | null; menuText: MenuText; phone?: string }) {
  const { count, setOpen, ready } = useCart();
  const wish = useWishlist();
  const { toast } = useToast();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const closeSearch = useCallback(() => setSearch(false), []);

  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menu]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const primary = categories.filter((c) => c.showInMenu !== false);

  const tel = phone.replace(/[^\d+]/g, "");
  const navLink = (active: boolean) =>
    cn("caps flex h-full items-center whitespace-nowrap px-4 font-serif !text-[13px] !tracking-[0.12em] transition-colors hover:bg-sage-dark focus-visible:!outline-none focus-visible:bg-sage-dark focus-visible:underline focus-visible:underline-offset-4", active && "bg-sage-dark");

  return (
    <>
      {promo.show && promo.text && (
        <div className="flex items-center justify-center gap-3 bg-ink px-4 py-2 text-center text-[12px] leading-snug text-paper/90 sm:text-[13px]">
          <span>{promo.text}</span>
          {promo.code && (
            <button
              onClick={() => {
                navigator.clipboard?.writeText(promo.code).then(() => toast(`Code ${promo.code} copied`)).catch(() => {});
              }}
              className="hidden rounded-full border border-paper/30 px-2.5 py-0.5 font-medium hover:border-paper sm:inline"
              title="Copy code"
            >
              {promo.code}
            </button>
          )}
        </div>
      )}

      {/* Large screens: phone, round logo and cart on a white band; the green menu below it stays at the top */}
      <div className="hidden bg-paper xl:block">
        <div className="mx-auto grid h-[150px] max-w-[1200px] grid-cols-3 items-center px-8">
          <div className="flex items-center gap-4">
            {phone && (
              <a href={`tel:${tel}`} className="group flex items-center gap-3">
                <span className="text-right">
                  {menuText.call && <span className="block text-[12px] text-muted">{menuText.call}</span>}
                  <span className="caps block !text-[13px] text-ink">{phone}</span>
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-peach text-paper transition-transform group-hover:rotate-12"><Phone size={17} strokeWidth={1.8} /></span>
              </a>
            )}
          </div>
          <Link href="/" aria-label="Rosévia home" className="justify-self-center transition-transform duration-500 hover:scale-[1.04]">
            <Logo variant="full" className="h-[112px]" />
          </Link>
          <div className="flex items-center justify-end gap-1">
            <button onClick={() => setSearch(true)} aria-label="Search" className="p-2.5 hover:text-wine"><Search size={20} strokeWidth={1.5} /></button>
            <Link href="/account" aria-label={userName ? `Account: ${userName}` : "Sign in"} className="flex items-center gap-2 p-2.5 text-sm hover:text-wine">
              <User size={20} strokeWidth={1.5} />
              {userName && <span className="max-w-24 truncate">{userName.split(" ")[0]}</span>}
            </Link>
            <button onClick={() => wish.setOpen(true)} aria-label="Wishlist" className="relative p-2.5 hover:text-wine">
              <Heart size={20} strokeWidth={1.5} />
              {wish.ready && wish.items.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-wine" />}
            </button>
            <button onClick={() => setOpen(true)} aria-label="Open cart" className="group ml-3 flex items-center gap-3">
              <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-peach text-paper transition-transform group-hover:-rotate-12">
                <ShoppingBag size={17} strokeWidth={1.8} />
              </span>
              <span className="text-left">
                {menuText.cart && <span className="block text-[12px] text-muted">{menuText.cart}</span>}
                <span key={count} className={cn("caps block !text-[13px] text-olive", ready && count > 0 && "bag-bump")}>({ready ? count : 0}) items</span>
              </span>
            </button>
          </div>
        </div>
      </div>
      <nav aria-label="Main" className={cn("sticky top-0 z-40 hidden h-[52px] bg-sage text-ink transition-shadow xl:block", scrolled && "shadow-[0_6px_20px_-10px_rgb(52_57_47/0.35)]")}>
        <div className="mx-auto flex h-full max-w-[1200px] items-stretch justify-center">
          <Link href="/" aria-label="Rosévia home" className={cn("flex items-center overflow-hidden pr-3 transition-all duration-500", scrolled ? "w-28 opacity-100" : "w-0 pr-0 opacity-0")}>
            <Logo className="h-6" />
          </Link>
          <Link href="/" className={navLink(pathname === "/")}>{menuText.home}</Link>
          <Link href="/shop" className={navLink(pathname === "/shop")}>{menuText.shopAll}</Link>
          {primary.map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className={navLink(false)}>{c.name}</Link>
          ))}
          {menuText.sale && <Link href="/shop?sale=1" className={cn(navLink(false), "text-wine-dark")}>{menuText.sale}</Link>}
          {menuText.help && <Link href="/support" className={navLink(pathname === "/support")}>{menuText.contact}</Link>}
        </div>
      </nav>

      {/* Phones and tablets: one compact bar that stays at the top */}
      <header className={cn("sticky top-0 z-40 border-b bg-paper transition-colors xl:hidden", scrolled ? "border-line" : "border-transparent")}>
        <div className="relative flex h-16 items-center px-4 md:px-8">
          <button className="-ml-2.5 p-2.5" onClick={() => setMenu(true)} aria-label="Open menu">
            <Menu size={22} strokeWidth={1.5} />
          </button>
          <Link href="/" aria-label="Rosévia home" className="absolute left-1/2 -translate-x-1/2"><Logo variant="compact" className="h-11" /></Link>
          <div className="ml-auto flex items-center gap-1">
            <button onClick={() => setSearch(true)} aria-label="Search" className="p-2"><Search size={20} strokeWidth={1.5} /></button>
            <Link href="/account" aria-label={userName ? `Account: ${userName}` : "Sign in"} className="hidden p-2 md:block"><User size={20} strokeWidth={1.5} /></Link>
            <button onClick={() => setOpen(true)} aria-label="Open cart" className="relative p-2">
              <ShoppingBag size={20} strokeWidth={1.5} />
              {ready && count > 0 && (
                <span key={count} className="bag-bump absolute right-0 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-wine px-1 text-[10px] font-medium text-paper">{count}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <SearchModal open={search} onClose={closeSearch} categories={categories} hint={menuText.searchHint} ideas={menuText.searchIdeas} />
      <MobileNav onSearch={() => setSearch(true)} />

      {menu && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 bg-ink/40 animate-[fade-in_.2s_ease-out]" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper animate-[slide-in-left_.25s_ease-out]">
            <div className="flex h-16 items-center justify-between bg-sage px-5">
              <Logo className="h-6" />
              <button onClick={() => setMenu(false)} className="-mr-2 p-2" aria-label="Close menu"><X size={22} strokeWidth={1.5} /></button>
            </div>
            {/* Close on tap: categories share the /shop path, so a path change alone can't be relied on */}
            <nav onClick={(e) => (e.target as Element).closest("a") && setMenu(false)} className="flex flex-col overflow-y-auto px-5 py-4">
              <Link href="/shop" className="border-b border-line py-3.5 font-serif text-[16px] transition-colors hover:text-wine">{menuText.shopAll}</Link>
              {primary.map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} className="border-b border-line py-3.5 font-serif text-[16px] transition-colors hover:text-wine">{c.name}</Link>
              ))}
              {menuText.sale && <Link href="/shop?sale=1" className="border-b border-line py-3.5 font-serif text-[16px] text-wine">{menuText.sale}</Link>}
              <div className="mt-6 space-y-3 text-sm text-muted">
                <Link href="/account" className="block">{userName ? `My account (${userName.split(" ")[0]})` : menuText.account}</Link>
                {menuText.track && <Link href="/track" className="block">{menuText.track}</Link>}
                {menuText.help && <Link href="/support" className="block">{menuText.help}</Link>}
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
