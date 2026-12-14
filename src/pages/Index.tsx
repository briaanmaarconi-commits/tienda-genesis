import SmartImage from "@/components/SmartImage";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import HeroVideo from "@/components/HeroVideo";
import { useBestSellers, useProducts, useSiteSettings } from "@/hooks/useShopData";
import { Skeleton } from "@/components/ui/skeleton";
import { Truck, ShieldCheck, CreditCard, Sparkles, MapPin, MessageCircle } from "lucide-react";
import { productOnSale, productDiscountPercent } from "@/lib/offers";
import { trackWhatsAppContact } from "@/lib/metaPixel";
import { LEGAL } from "@/lib/legal";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";

const categories = [
  { name: "Eventos", match: /pulsera|entrada|souvenir|numeros-3d/ },
  { name: "Regalos personalizados", match: /box|llavero|spotify|messi/ },
  { name: "Fotos y cuadros", match: /foto|polaroid|intax|cuadro/ },
  { name: "Emprendedores", match: /calco|sticker|emprendedor|tarjeta|diploma/ },
];

const steps = [
  { img: "/media/paso-1-elegis.jpg", title: "Elegís tu producto", text: "Pulseras, entradas, cuadros, calcos y más. Elegí colores, cantidad y extras." },
  { img: "/media/paso-2-diseno.jpg", title: "Te mandamos el diseño gratis", text: "Lo armamos con tu nombre, fecha o logo y lo ajustamos hasta que te encante." },
  { img: "/media/paso-3-qr.jpg", title: "Te llega listo, con QR si querés", text: "Imprimimos y enviamos a todo el país. Con QR controlás la entrada desde el celular." },
];

// "Trabajos reales": product photos already on the site, in this order.
const gallerySlugs = ["entradas", "souvenir-irina", "pulseras-holograficas", "cuadro-de-spotify", "pack-emprendedor-1", "pack-intax"];

const firstImage = (p: any) => (p?.images ?? []).slice().sort((a: any, b: any) => a.sort_order - b.sort_order)[0];

const Index = () => {
  const [category, setCategory] = useState<string | null>(null);
  const { data: products, isLoading: lp } = useProducts({ featuredOnly: false });
  const { data: site } = useSiteSettings();
  const { data: bestIds } = useBestSellers();

  const available = (products ?? []).filter((product) => product.active !== false);
  const matches = categories.find((item) => item.name === category)?.match;
  const onSale = useMemo(
    () => (products ?? []).filter((p: any) => p.active !== false && productOnSale(p))
      .sort((a: any, b: any) => productDiscountPercent(b) - productDiscountPercent(a))
      .slice(0, 8),
    [products]
  );
  const gallery = gallerySlugs
    .map((slug) => available.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => !!p && !!firstImage(p));
  const waNum = site?.whatsapp?.replace(/\D/g, "");
  // Ranked from real orders; hidden until there are enough to fill a row.
  const bestSellers = (bestIds ?? [])
    .map((id) => available.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p)
    .slice(0, 4);
  // Without a category filter, products already shown above (best sellers, offers) are not repeated below.
  const shownAbove = new Set([...(bestSellers.length >= 3 ? bestSellers : []), ...onSale].map((p: any) => p.id));
  const catalog = matches
    ? available.filter((product) => matches.test(product.slug))
    : available.filter((product) => !shownAbove.has(product.id));

  return (
    <>
      {/* Portada */}
      <section className="container px-4 pt-4 sm:px-8 md:pt-6">
        <div className="relative isolate overflow-hidden rounded-3xl bg-foreground">
          <div className="absolute inset-0 -z-10">
            <HeroVideo />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10 md:bg-gradient-to-r md:from-black/70 md:via-black/35 md:to-transparent" />
          </div>
          <div className="flex min-h-[480px] flex-col justify-end p-6 text-white sm:p-10 md:min-h-[520px] md:max-w-xl md:justify-center md:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Génesis Impresiones</p>
            <h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl md:text-6xl">Impresiones y productos personalizados</h1>
            <p className="mt-4 max-w-md text-base text-white/85 sm:text-lg">Pulseras para eventos, fotos y cuadros, calcos y materiales para tu emprendimiento. Diseño gratis y envíos a todo el país.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full"><a href="#productos">Ver productos</a></Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-white/70 bg-transparent text-white hover:bg-white hover:text-foreground">
                <Link to="/producto/pulseras-holograficas">Pulseras holográficas</Link>
              </Button>
            </div>
          </div>
        </div>
        <nav aria-label="Categorías de productos" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap">
          {categories.map(({ name }) => (
            <Button key={name} asChild variant={category === name ? "default" : "secondary"} className="shrink-0 rounded-full">
              <a href="#productos" onClick={() => setCategory(name)}>{name}</a>
            </Button>
          ))}
        </nav>
      </section>

      {bestSellers.length >= 3 && (
        <section className="container mt-14">
          <div className="mb-6">
            <h2 className="text-2xl md:text-3xl">Los más pedidos</h2>
            <p className="mt-1 text-sm text-muted-foreground">Lo que más nos encargaron en los últimos meses.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {bestSellers.map((p, i) => (
              <div key={p.id} className="relative">
                <span className="pointer-events-none absolute right-2 top-2 z-10 rounded-full bg-background/90 px-2 py-0.5 font-display text-xs font-bold text-foreground">#{i + 1}</span>
                <ProductCard product={p as any} />
              </div>
            ))}
          </div>
        </section>
      )}

      {onSale.length > 0 && (
        <section className="container mt-14">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl md:text-3xl">Ofertas</h2>
            <Link to="/ofertas" className="text-sm font-medium text-primary hover:underline">Ver todas →</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {onSale.map((p: any) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Cómo funciona */}
      <section className="mt-20 bg-secondary/60 py-14">
        <div className="container">
          <h2 className="text-center text-2xl md:text-3xl">Cómo funciona</h2>
          <p className="mx-auto mt-2 max-w-md text-center text-muted-foreground">Del pedido a tus manos en tres pasos.</p>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  <img src={s.img} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">{i + 1}</span>
                  <div>
                    <h3 className="text-lg">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {waNum && (
            <div className="mt-10 text-center">
              <Button asChild size="lg" className="rounded-full">
                <a
                  href={`https://wa.me/${waNum}?text=${encodeURIComponent("¡Hola! Quiero pedir un diseño gratis.")}`}
                  onClick={() => trackWhatsAppContact("home")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle /> Pedir mi diseño gratis
                </a>
              </Button>
            </div>
          )}
        </div>
      </section>

      <section id="productos" className="container mt-16 scroll-mt-24">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl md:text-3xl">{category ?? (shownAbove.size > 0 ? "Más productos" : "Productos")}</h2>
          {category && <Button variant="ghost" onClick={() => setCategory(null)}>Ver todos los productos</Button>}
        </div>
        {lp ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
          </div>
        ) : catalog.length === 0 ? (
          <p className="rounded-2xl bg-muted p-8 text-center text-muted-foreground">
            Por el momento no hay productos en esta selección.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {catalog.map((p) => <ProductCard key={p.id} product={p as any} />)}
          </div>
        )}
      </section>

      {/* Trabajos reales */}
      {gallery.length > 0 && (
        <section className="container mt-20">
          <h2 className="text-2xl md:text-3xl">Trabajos reales</h2>
          <p className="mt-2 text-muted-foreground">Algunos pedidos que hicimos para nuestros clientes.</p>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {gallery.map((p) => {
              const img = firstImage(p);
              return (
                <Link key={p.id} to={`/producto/${p.slug}`} className="group relative aspect-square overflow-hidden rounded-2xl">
                  <SmartImage url={img.url} alt={p.name} focal_x={img.focal_x} focal_y={img.focal_y} zoom={img.zoom} fit={img.fit} width={480} className="transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 pt-10 text-sm font-semibold text-white">{p.name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Local real */}
      <section className="container mt-20">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-card md:grid-cols-2">
          <div className="aspect-[4/3]">
            <img src="/media/local-genesis.jpg" alt="Nuestro local de Génesis Impresiones" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>
          <div className="p-6 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Somos un local real</p>
            <h2 className="mt-2 text-2xl md:text-3xl">Imprimimos todo en nuestro taller</h2>
            <p className="mt-3 text-muted-foreground">Diseñamos, imprimimos y armamos cada pedido nosotros. Podés escribirnos, consultarnos o pasar a buscar tu pedido.</p>
            <p className="mt-5 flex items-start gap-2 text-sm font-medium"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {LEGAL.address}</p>
            <Button asChild variant="outline" className="mt-6 rounded-full"><Link to="/nosotros">Conocenos</Link></Button>
          </div>
        </div>
      </section>

      <section className="container mt-16 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[
          { Icon: Truck, title: "Envíos a todo el país", text: "Por correo y privados." },
          { Icon: CreditCard, title: "Múltiples pagos", text: "Tarjeta, transferencia o efectivo." },
          { Icon: ShieldCheck, title: "Compra segura", text: "Tus datos siempre protegidos." },
          { Icon: Sparkles, title: "Calidad premium", text: "Productos de primera." },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="flex flex-col items-center text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-secondary text-primary"><Icon className="h-5 w-5" /></span>
            <h3 className="mt-3 text-sm font-bold sm:text-base">{title}</h3>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
};

export default Index;
