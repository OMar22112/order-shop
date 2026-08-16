import Image from "next/image";

/**
 * One slow marquee strip of tightly-cropped photo details. Decorative only.
 */
const CROPS = [
  { src: "/media/market-stall-keychains.jpg", pos: "object-[15%_80%]" },
  { src: "/media/live-edge-sign-workbench.jpg", pos: "object-[55%_45%]" },
  { src: "/media/market-stall-keychains.jpg", pos: "object-[85%_30%]" },
  { src: "/media/siwa-oasis-poster.jpg", pos: "object-[50%_15%]" },
  { src: "/media/live-edge-sign-workbench.jpg", pos: "object-[25%_70%]" },
  { src: "/media/market-stall-keychains.jpg", pos: "object-[50%_55%]" },
];

export default function Marquee() {
  return (
    <div className="overflow-hidden py-2" aria-hidden="true" dir="ltr">
      <div className="flex w-max animate-marquee gap-3 motion-reduce:animate-none">
      {[0, 1].map((half) => (
        <div key={half} className="flex shrink-0 gap-3">
          {CROPS.map((c, i) => (
            <div key={i} className="relative h-28 w-44 shrink-0 overflow-hidden sm:h-36 sm:w-60">
              <Image
                src={c.src}
                alt=""
                fill
                sizes="240px"
                className={`object-cover ${c.pos}`}
              />
            </div>
          ))}
        </div>
      ))}
      </div>
    </div>
  );
}
