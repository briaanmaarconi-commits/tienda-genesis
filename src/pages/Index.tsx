import SmartImage from "@/components/SmartImage";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/hooks/useShopData";
import { Skeleton } from "@/components/ui/skeleton";
import { Truck, ShieldCheck, CreditCard, Sparkles } from "lucide-react";
import { productOnSale, productDiscountPercent } from "@/lib/offers";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";

const categories = [
  { name: "Eventos", match: /pulsera|entrada|souvenir|numeros-3d/ },
  { name: "Regalos personalizados", match: /box|llavero|spotify|messi/ },
  { name: "Fotos y cuadros", match: /foto|polaroid|intax|cuadro/ },
  { name: "Emprendedores", match: /calco|sticker|emprendedor|tarjeta|diploma/ },
];

const Index = () => {
  const [category, setCategory] = useState<string | null>(null);
  const { data: products, isLoading: lp } = useProducts({ featuredOnly: false });

  const available = (products ?? []).filter((product) => product.active !== false);
  const featured = available.find((product) => product.slug === "pulseras-holograficas" && product.images?.length)
    ?? available.find((product) => product.images?.length);
  const image = featured?.images?.[0];
  const matches = categories.find((item) => item.name === category)?.match;
  const onSale = useMemo(
    () => (products ?? []).filter((p: any) => p.active !== false && productOnSale(p))
      .sort((a: any, b: any) => productDiscountPercent(b) - productDiscountPercent(a))
      .slice(0, 8),
    [products]
  );
  // Without a category filter, products already shown under "Ofertas" are not repeated below.
  const saleIds = new Set(onSale.map((p: any) => p.id));
  const catalog = matches
    ? available.filter((product) => matches.test(product.slug))
    : available.filter((product) => !saleIds.has(product.id));

  return (
    <>
      <section className="container px-4 pt-6 sm:px-8">
        <div className="grid items-center gap-6 overflow-hidden rounded-3xl border bg-card p-6 md:grid-cols-2 md:p-10">
          <div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Impresiones y productos personalizados</h1>
            <p className="mt-3 max-w-md text-muted-foreground">Pulseras para eventos, fotos y cuadros, calcos y materiales para tu emprendimiento.</p>
            <Button asChild size="lg" className="mt-5 rounded-full"><a href="#productos">Ver productos</a></Button>
          </div>
          {image && (
            <Link to={`/producto/${featured.slug}`} className="relative block h-44 overflow-hidden rounded-2xl sm:h-56 md:h-72">
              <SmartImage url={image.url} alt={featured.name} focal_x={image.focal_x} focal_y={image.focal_y} zoom={image.zoom} fit={image.fit} loading="eager" fetchPriority="high" width={760} />
              <span className="absolute bottom-3 left-3 rounded-full bg-card px-3 py-1.5 text-sm font-semibold">{featured.name}</span>
            </Link>
          )}
        </div>
        <nav aria-label="Categorías de productos" className="mt-4 flex flex-wrap gap-2">
          {categories.map(({ name }) => (
            <Button key={name} asChild variant={category === name ? "default" : "outline"} className="rounded-full">
              <a href="#productos" onClick={() => setCategory(name)}>{name}</a>
            </Button>
          ))}
        </nav>
      </section>

      {onSale.length > 0 && (
        <section className="container mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl">🔥 Ofertas</h2>
            <Link to="/ofertas" className="text-sm font-medium text-primary hover:underline">Ver todas →</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {onSale.map((p: any) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section id="productos" className="container mt-12 scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl md:text-3xl">{category ?? (onSale.length > 0 ? "Más productos" : "Productos")}</h2>
          {category && <Button variant="outline" onClick={() => setCategory(null)}>Ver todos los productos</Button>}
        </div>
        {lp ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
          </div>
        ) : catalog.length === 0 ? (
          <p className="rounded-2xl border bg-muted p-8 text-center text-muted-foreground">
            Por el momento no hay productos en esta selección.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {catalog.map((p) => <ProductCard key={p.id} product={p as any} />)}
          </div>
        )}
      </section>

      <section className="container mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { Icon: Truck, title: "Envíos a todo el país", text: "Por correo y privados." },
          { Icon: CreditCard, title: "Múltiples pagos", text: "Tarjeta, transferencia o efectivo." },
          { Icon: ShieldCheck, title: "Compra segura", text: "Tus datos siempre protegidos." },
          { Icon: Sparkles, title: "Calidad premium", text: "Productos de primera." },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="rounded-2xl border bg-card p-6 text-center">
            <Icon className="mx-auto text-primary" />
            <h3 className="mt-3 font-bold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
};

export default Index;
