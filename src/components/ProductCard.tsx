import { Link } from "react-router-dom";
import { formatPrice } from "@/lib/helpers";
import { isOnSale, productOnSale, productDiscountPercent } from "@/lib/offers";
import SmartImage from "@/components/SmartImage";

type Img = { url: string; sort_order: number; focal_x?: number; focal_y?: number; zoom?: number; fit?: string };
type P = {
  slug: string;
  name: string;
  price?: number | string;
  compare_at_price?: number | string | null;
  sale_starts_at?: string | null;
  sale_ends_at?: string | null;
  images?: Img[];
  packs?: any[];
};

const ProductCard = ({ product }: { product: P }) => {
  const img = product.images?.slice().sort((a, b) => a.sort_order - b.sort_order)[0];
  const onSale = productOnSale(product);
  const pct = onSale ? productDiscountPercent(product) : 0;
  const productSale = isOnSale(product as any);
  const packPrices = (product.packs ?? []).map((pack) => Number(pack.price)).filter((price) => price > 0);
  const basePrice = Number(product.price);
  const price = packPrices.length ? Math.min(...packPrices) : basePrice;
  const varies = new Set(packPrices).size > 1;

  return (
    <Link
      to={`/producto/${product.slug}`}
      className="group relative flex h-full flex-col"
    >
      {onSale && pct > 0 && (
        <span className="absolute left-2 top-2 z-10 rounded-full bg-sale px-2.5 py-1 text-xs font-bold text-white">
          -{pct}%
        </span>
      )}
      <div className="aspect-square overflow-hidden rounded-2xl bg-muted transition-shadow group-hover:shadow-[var(--shadow-card)]">
        <SmartImage
          url={img?.url}
          alt={product.name}
          focal_x={img?.focal_x}
          focal_y={img?.focal_y}
          zoom={img?.zoom}
          fit={img?.fit}
          width={400}
          className="transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3">
        <h3 className="font-display text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary sm:text-base">{product.name}</h3>
        {productSale && basePrice === price && !varies ? (
          <p className="mt-1 text-sm">
            <span className="font-bold text-sale">{formatPrice(Number(product.price))}</span>
            <span className="ml-1.5 text-xs text-muted-foreground line-through">{formatPrice(Number(product.compare_at_price))}</span>
          </p>
        ) : (
          <p className="mt-1 text-sm">
            {price > 0 ? (
              <>{varies && <span className="text-muted-foreground">Desde </span>}<span className="font-bold">{formatPrice(price)}</span></>
            ) : (
              <span className="text-muted-foreground">Consultar precio</span>
            )}
          </p>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
