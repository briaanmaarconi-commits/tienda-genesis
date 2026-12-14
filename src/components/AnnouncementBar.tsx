import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, Palette, Truck } from "lucide-react";
import { api } from "@/lib/api";

type Method = { name: string; provider?: string | null; active?: boolean };

const joinEs = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} o ${items[items.length - 1]}`;

/** Thin bar above the header. Shipping and payment lines come from what's active in the admin. */
const AnnouncementBar = () => {
  const { data: shipping } = useQuery({ queryKey: ["shipping-methods"], queryFn: () => api.get<Method[]>("/shipping-methods") });
  const { data: payments } = useQuery({ queryKey: ["payment-methods"], queryFn: () => api.get<Method[]>("/payment-methods") });

  const messages = useMemo(() => {
    const out: { Icon: typeof Truck; text: string; short: string }[] = [];
    const ship = (shipping ?? []).filter((m) => m.active !== false);
    const carriers = [
      ship.some((m) => m.provider === "correo") && "Correo Argentino",
      ship.some((m) => /andreani/i.test(m.provider ?? "") || /andreani/i.test(m.name)) && "Andreani",
    ].filter(Boolean) as string[];
    if (carriers.length) out.push({ Icon: Truck, text: `Envíos a todo el país por ${carriers.join(" y ")}`, short: "Envíos a todo el país" });

    const pay = (payments ?? []).filter((m) => m.active !== false);
    const ways = [
      pay.some((m) => m.provider === "mercadopago") && "Mercado Pago",
      pay.some((m) => /tarjeta/i.test(m.name)) && "tarjeta",
      pay.some((m) => /transferencia/i.test(m.name)) && "transferencia",
      pay.some((m) => /efectivo/i.test(m.name)) && "efectivo",
    ].filter(Boolean) as string[];
    if (ways.length) out.push({ Icon: CreditCard, text: `Pagá con ${joinEs(ways)}`, short: `Pagá con ${joinEs(ways.slice(0, 2))}` });

    out.push({ Icon: Palette, text: "Diseño gratis en pulseras, entradas y calcos", short: "Diseño gratis en pulseras y entradas" });
    return out;
  }, [shipping, payments]);

  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % messages.length), 4500);
    return () => window.clearInterval(t);
  }, [messages.length]);

  const current = messages[i % messages.length];

  return (
    <div className="bg-foreground text-background">
      <div className="container flex h-9 items-center justify-center text-xs font-medium sm:text-[13px]">
        {/* Mobile: one message at a time */}
        <p key={i} className="flex min-w-0 animate-in fade-in items-center gap-2 whitespace-nowrap duration-500 lg:hidden" aria-live="off">
          <current.Icon className="h-3.5 w-3.5 shrink-0 opacity-80" /> <span className="truncate">{current.short}</span>
        </p>
        {/* Desktop: all of them */}
        <ul className="hidden items-center gap-6 lg:flex">
          {messages.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="h-3.5 w-3.5 opacity-80" /> {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AnnouncementBar;
