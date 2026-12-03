import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CartAdded({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="mt-3 rounded-xl border border-primary/30 bg-card p-4">
      <p role="status" className="flex items-center gap-2 font-semibold">
        <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" /> Agregado al carrito
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild><Link to="/carrito">Ir al carrito</Link></Button>
        <Button variant="outline" onClick={onContinue}>Seguir comprando</Button>
      </div>
    </div>
  );
}
