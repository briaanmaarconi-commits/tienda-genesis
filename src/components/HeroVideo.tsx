import { useEffect, useState } from "react";

const SOURCES = {
  wide: { video: "/media/portada-pulseras-horizontal.mp4", poster: "/media/portada-pulseras-horizontal.jpg" },
  tall: { video: "/media/portada-pulseras-vertical.mp4", poster: "/media/portada-pulseras-vertical.jpg" },
};

const query = "(min-width: 768px)";
const reducedMotion = "(prefers-reduced-motion: reduce)";

/** Muted looping clip of the holographic wristbands; a still poster when motion is reduced. */
const HeroVideo = ({ className = "" }: { className?: string }) => {
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  const [still] = useState(() => typeof window !== "undefined" && window.matchMedia(reducedMotion).matches);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setWide(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const src = wide ? SOURCES.wide : SOURCES.tall;
  if (still) return <img src={src.poster} alt="" className={`h-full w-full object-cover ${className}`} />;

  return (
    <video
      key={src.video}
      className={`h-full w-full object-cover ${className}`}
      src={src.video}
      poster={src.poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
};

export default HeroVideo;
