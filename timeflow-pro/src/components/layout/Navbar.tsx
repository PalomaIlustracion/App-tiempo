import { useState } from "react";
import { Search, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { SearchBar } from "@/components/search/SearchBar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { getInitials } from "@/lib/utils";

export function Navbar({ title }: { title: string }) {
  const { profile, user, signOut } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const name = profile?.nombre || user?.email?.split("@")[0] || "Usuario";

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/80 backdrop-blur px-4 py-3 lg:px-6">
      <h1 className="text-lg font-semibold tracking-tight">{title}</h1>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSearchOpen(true)}
          className="hidden sm:flex text-muted-foreground gap-2"
        >
          <Search className="h-4 w-4" />
          Buscar
          <kbd className="ml-2 rounded border border-border px-1.5 py-0.5 text-[10px]">/</kbd>
        </Button>
        <Button variant="outline" size="icon" className="sm:hidden" onClick={() => setSearchOpen(true)} aria-label="Buscar">
          <Search className="h-4 w-4" />
        </Button>

        <ThemeSwitcher />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-primary font-medium text-sm">
              {getInitials(name)}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="px-2 py-1.5 text-sm">
              <p className="font-medium">{name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserIcon className="h-4 w-4" /> Perfil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => signOut()} className="text-destructive">
              <LogOut className="h-4 w-4" /> Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <SearchBar open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
