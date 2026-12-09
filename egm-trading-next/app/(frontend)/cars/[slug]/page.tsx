import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarGallery } from "@/components/CarGallery";
import { ChatButton, ChatProvider } from "@/components/Chat";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Blueprint } from "@/components/ui/Blueprint";
import { ChevronLeft, PhoneIcon } from "@/components/ui/icons";
import { getCarBySlug } from "@/lib/get-cars";
import { carMeta } from "@/lib/cars";
import { site } from "@/lib/site";
import { btn, container, cx, kicker } from "@/lib/ui";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) return { title: "Car" };
  const title = `${car.year} ${car.name} — ${car.price}`;
  const description = car.description?.slice(0, 160) || `${car.year} ${car.name}. ${car.detail}`;
  return {
    title,
    description,
    alternates: { canonical: `/cars/${car.slug}` },
    openGraph: { title, description, url: `/cars/${car.slug}` },
  };
}

export default async function CarPage({ params }: Props) {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) notFound();

  const paragraphs = car.description?.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean) ?? [];

  return (
    <ChatProvider>
      <Nav />
      <main className={cx(container, "pb-16 pt-6 md:pt-10")}>
        <Link href="/#stock" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-steel-700">
          <ChevronLeft size={18} />
          All cars
        </Link>

        <div className="mt-4 grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)] lg:gap-12">
          <CarGallery images={car.images} name={`${car.year} ${car.name}`} />
          <div className="flex flex-col gap-3">
            <span className={kicker}>{carMeta(car)}</span>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h1 className="text-[clamp(36px,8vw,56px)] uppercase leading-none">{car.name}</h1>
              <span className="font-heading text-[clamp(32px,6vw,44px)] font-semibold leading-none tabular-nums">{car.price}</span>
            </div>
            {car.variant && <p className="text-[15px] text-ink/80">{car.variant}</p>}
            <p className="text-sm text-ink/70">{car.detail}</p>
            <div className="mt-2 flex flex-col gap-1.5">
              <a
                href={site.phoneHref}
                aria-label={`Send an enquiry about the ${car.year} ${car.name} — call ${site.phone}`}
                className={cx(btn.base, btn.primary, "min-h-[50px] w-full text-base")}
              >
                <PhoneIcon size={18} />
                Send an enquiry
              </a>
              <a
                href={site.phoneHref}
                aria-label={`Make an offer on the ${car.year} ${car.name} — call ${site.phone}`}
                className={cx(btn.base, btn.ghost, btn.md, "w-full")}
              >
                Make an offer
              </a>
              <ChatButton
                car={car}
                label={`Request a callback about the ${car.year} ${car.name}`}
                className={cx(btn.base, btn.secondary, btn.md, "w-full")}
              >
                Request a callback
              </ChatButton>
            </div>
          </div>
        </div>

        {paragraphs.length > 0 && (
          <section className="mt-12 max-w-[760px]">
            <span className={kicker}>Description</span>
            <div className="mt-3 space-y-4 text-[15px] leading-relaxed text-ink/85">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>
        )}

        {!!car.specs?.length && (
          <section className="mt-12">
            <span className={kicker}>Specifications</span>
            <h2 className="mt-2 text-[clamp(28px,6vw,40px)] uppercase leading-none">Full spec</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {car.specs.map((group) => (
                <Blueprint key={group.category} className="px-4 py-4 md:px-5">
                  <h3 className="text-[22px] uppercase">{group.category}</h3>
                  <dl className="mt-2">
                    {group.items.map((item, index) => (
                      <div key={`${group.category}-${index}`} className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 text-[15px]">
                        <dt className="text-ink/70">{item.label}</dt>
                        <dd className="text-right font-medium">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </Blueprint>
              ))}
            </div>
          </section>
        )}

        {!!car.features?.length && (
          <section className="mt-12">
            <span className={kicker}>Equipment</span>
            <h2 className="mt-2 text-[clamp(28px,6vw,40px)] uppercase leading-none">Features</h2>
            <div className="mt-6 grid gap-6">
              {car.features.map((group) => (
                <Blueprint key={group.category} className="px-4 py-4 md:px-5">
                  <h3 className="text-[22px] uppercase">
                    {group.category}
                    <span className="ml-2 text-base tracking-normal text-ink/50">{group.items.length}</span>
                  </h3>
                  <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
                    {group.items.map((item, index) => (
                      <li key={`${group.category}-${index}`} className="border-t border-line py-2.5 text-[15px]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </Blueprint>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </ChatProvider>
  );
}
