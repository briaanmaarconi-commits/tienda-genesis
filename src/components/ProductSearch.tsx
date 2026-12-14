import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import SmartImage from "@/components/SmartImage";
import { useProducts } from "@/hooks/useShopData";

/** Header search: type to find a product by name and jump to it. */
const ProductSearch = () => {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const { data: products } = useProducts({ featuredOnly: false });
  const list = (products ?? []).filter((p: any) => p.active !== false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Buscar" onClick={() => setOpen(true)}>
        <Search />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="¿Qué estás buscando? Pulseras, cuadros, calcos…" />
        <CommandList>
          <CommandEmpty>No encontramos productos con ese nombre.</CommandEmpty>
          <CommandGroup heading="Productos">
            {list.map((p: any) => {
              const img = (p.images ?? []).slice().sort((a: any, b: any) => a.sort_order - b.sort_order)[0];
              return (
                <CommandItem
                  key={p.id}
                  value={`${p.name} ${p.slug}`}
                  onSelect={() => {
                    setOpen(false);
                    nav(`/producto/${p.slug}`);
                  }}
                  className="gap-3"
                >
                  <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-md">
                    <SmartImage url={img?.url} alt="" focal_x={img?.focal_x} focal_y={img?.focal_y} zoom={img?.zoom} fit={img?.fit} width={40} fallback={<span />} />
                  </div>
                  <span>{p.name}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
};

export default ProductSearch;
