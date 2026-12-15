import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSiteSettings } from "@/hooks/useShopData";
import { Skeleton } from "@/components/ui/skeleton";
import { trackWhatsAppContact } from "@/lib/metaPixel";
import { LEGAL } from "@/lib/legal";

const Footer = () => {
  const { data: s, isLoading } = useSiteSettings();

  const siteName = isLoading ? (
    <Skeleton className="inline-block h-5 w-32 rounded-md" />
  ) : (
    <>{s?.site_name || "Tienda Genesis"}</>
  );

  return (
    <footer className="mt-20 bg-secondary/70 text-foreground">
      <div className="container grid gap-10 py-12 md:grid-cols-4">
        <div>
          {s?.logo_url ? (
            <img src={s.logo_url} alt={s?.site_name || "Génesis Impresiones"} className="h-10 w-auto object-contain" loading="lazy" />
          ) : (
            <h3 className="text-xl font-extrabold">{siteName}</h3>
          )}
          <p className="mt-3 text-sm text-muted-foreground">Productos personalizados, diseño gratis y envíos a todo el país.</p>
          <div className="mt-4 flex gap-3">
            {s?.instagram_url && <a href={s.instagram_url} aria-label="Instagram" className="rounded-full bg-background p-2 text-primary hover:bg-primary hover:text-primary-foreground"><Instagram size={18} /></a>}
            {s?.facebook_url && <a href={s.facebook_url} aria-label="Facebook" className="rounded-full bg-background p-2 text-primary hover:bg-primary hover:text-primary-foreground"><Facebook size={18} /></a>}
            {s?.whatsapp && <a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} onClick={() => trackWhatsAppContact("footer")} aria-label="WhatsApp" className="rounded-full bg-background p-2 text-primary hover:bg-primary hover:text-primary-foreground"><MessageCircle size={18} /></a>}
          </div>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold">Tienda</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary">Inicio</Link></li>
            <li><Link to="/promos" className="hover:text-primary">Promos</Link></li>
            <li><Link to="/lista-de-precios" className="hover:text-primary">Lista de precios</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold">Información</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/info" className="hover:text-primary">Envíos y pagos</Link></li>
            <li><Link to="/nosotros" className="hover:text-primary">Conocenos</Link></li>
            <li><Link to="/privacidad" className="hover:text-primary">Política de privacidad</Link></li>
            <li><Link to="/terminos" className="hover:text-primary">Términos y condiciones</Link></li>
            <li><Link to="/devoluciones" className="hover:text-primary">Devoluciones y reembolsos</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold">Contacto</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Phone size={16} /> <a href={`https://wa.me/${LEGAL.phoneHref.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{LEGAL.phone}</a></li>
            <li className="flex items-center gap-2"><Mail size={16} /> <a href={`mailto:${LEGAL.email}`} className="hover:text-primary">{LEGAL.email}</a></li>
            <li className="flex items-center gap-2"><MapPin size={16} /> {LEGAL.address}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-foreground/10">
        <div className="container py-4 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {siteName}. Todos los derechos reservados.</p>
          <p className="mt-1">
            {LEGAL.brand} · Razón social: {LEGAL.legalName} ({LEGAL.legalNameAfip}) · CUIT {LEGAL.cuit} · {LEGAL.address} · Tel. {LEGAL.phone}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
