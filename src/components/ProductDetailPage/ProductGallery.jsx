import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard } from "swiper/modules";
import "swiper/css";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { FiChevronLeft, FiChevronRight, FiMaximize2 } from "react-icons/fi";
import SmartImage, { orderedImages } from "../ui/SmartImage";

const arrow =
  "absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-xl shadow-float transition hover:scale-105 disabled:hidden";

/** Carousel with a thumbnail rail. Clicking a photo opens it full screen with zoom. */
const ProductGallery = ({ images, name, cover = false }) => {
  const photos = orderedImages(images);
  const [swiper, setSwiper] = useState(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const many = photos.length > 1;

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {many && (
        <div className={`${cover ? "max-lg:!hidden" : ""} scrollbar-hide flex shrink-0 gap-3 overflow-auto p-0.5 sm:max-h-[520px] sm:w-[84px] sm:flex-col`}>
          {photos.map((url, i) => (
            <button
              key={url}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => swiper?.slideTo(i)}
              className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-3xl bg-canvas ring-2 transition ${
                i === index ? "ring-brand-deep" : "ring-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <SmartImage src={url} />
            </button>
          ))}
        </div>
      )}

      <div className={`group relative min-w-0 flex-1 overflow-hidden rounded-3xl bg-canvas ${cover ? "max-lg:rounded-none" : ""}`}>
        <Swiper
          modules={[Keyboard, A11y]}
          keyboard={{ enabled: true, onlyInViewport: true }}
          onSwiper={setSwiper}
          onSlideChange={(s) => setIndex(s.activeIndex)}
          className={`w-full sm:h-[440px] lg:h-[520px] ${cover ? "h-[400px]" : "h-[360px]"}`}
        >
          {photos.map((url, i) => (
            <SwiperSlide key={url}>
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label={`Open photo ${i + 1} full screen`}
                className="relative block h-full w-full cursor-zoom-in"
              >
                <SmartImage src={url} alt={`${name}, photo ${i + 1}`} fit="contain" priority={i === 0} />
              </button>
            </SwiperSlide>
          ))}
        </Swiper>

        {many && (
          <>
            <button type="button" aria-label="Previous photo" disabled={index === 0} onClick={() => swiper?.slidePrev()} className={`${arrow} left-3`}>
              <FiChevronLeft />
            </button>
            <button type="button" aria-label="Next photo" disabled={index === photos.length - 1} onClick={() => swiper?.slideNext()} className={`${arrow} right-3`}>
              <FiChevronRight />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute right-3 z-10 flex ${cover ? "bottom-9 lg:bottom-3" : "bottom-3"} items-center gap-2 rounded-full bg-ink/80 px-3 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-ink`}
        >
          <FiMaximize2 /> Zoom
          {many && <span className="font-medium text-white/70">{index + 1} of {photos.length}</span>}
        </button>
      </div>

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={photos.map((src) => ({ src }))}
        plugins={[Zoom, Thumbnails, Counter]}
        on={{ view: ({ index: next }) => swiper?.slideTo(next, 0) }}
        zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
        carousel={{ finite: true }}
        controller={{ closeOnBackdropClick: true }}
      />
    </div>
  );
};

export default ProductGallery;
