import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Mail, MessageCircle } from "lucide-react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { Image as SanityImage, PortableTextBlock } from "sanity";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { buildMetadata } from "@/lib/seo";
import { client } from "@/sanity/lib/client";
import { urlForImage } from "@/sanity/lib/image";

// Re-reads Sanity at most once a minute, so a Publish in Studio shows up quickly.
export const revalidate = 60;

type BioImage = SanityImage & { alt?: string };

interface FounderData {
  _id?: string;
  name?: string;
  role?: string;
  photo?: SanityImage & { alt?: string };
  shortBio?: string;
  bio?: PortableTextBlock[];
  achievements?: string[];
  email?: string;
  whatsapp?: string;
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
  seoTitle?: string;
  seoDescription?: string;
}

// One Founder Page document per founder. "Display Order" in Studio controls who appears first.
const foundersQuery = `*[_type == "founderPage"] | order(coalesce(displayOrder, 999) asc, _createdAt asc){
  _id, name, role, photo, shortBio, bio, achievements,
  email, whatsapp, linkedin, facebook, instagram, youtube, website,
  seoTitle, seoDescription
}`;

async function getFounders(): Promise<FounderData[]> {
  const rows = await client.fetch<FounderData[] | null>(foundersQuery).catch(() => null);
  return Array.isArray(rows) ? rows : [];
}

// The original page was written for the site owner. His contact details and background text are
// only used for him, and only until the matching fields are filled in Sanity.
const OWNER_NAME = /\bbah\b/i;
const OWNER_EMAIL = "muhammedjbah84@gmail.com";
const OWNER_WHATSAPP = "https://www.whatsapp.com/channel/0029VbAizC41NCrYce9fJ03i";
const OWNER_DEFAULT_NAME = "Muhammed J Bah";
const OWNER_DEFAULT_ROLE = "Founder, The Scholarship Circle";

const DEFAULT_TITLE = "Founder: Muhammed J Bah";
const DEFAULT_DESCRIPTION =
  "Meet Muhammed J Bah, founder of The Scholarship Circle, and learn why he created the platform for students searching for scholarship opportunities.";
const MULTI_TITLE = "Founders of The Scholarship Circle";
const MULTI_DESCRIPTION =
  "Meet the founders of The Scholarship Circle and learn why they created the platform for students searching for scholarship opportunities.";

export async function generateMetadata(): Promise<Metadata> {
  const founders = await getFounders();
  const multi = founders.length > 1;
  const seo = founders.find((f) => f.seoTitle || f.seoDescription);
  return buildMetadata({
    title: seo?.seoTitle || (multi ? MULTI_TITLE : DEFAULT_TITLE),
    description: seo?.seoDescription || (multi ? MULTI_DESCRIPTION : DEFAULT_DESCRIPTION),
    path: "/founder",
  });
}

/** Images inside a biography keep their natural proportions. */
const bioComponents: PortableTextComponents = {
  types: {
    image: ({ value }: { value: BioImage }) => {
      const builder = urlForImage(value);
      if (!builder) return null;
      const dims = /-(\d+)x(\d+)-/.exec(value.asset?._ref ?? "");
      const w = dims ? Math.min(Number(dims[1]), 1200) : 1200;
      const h = dims ? Math.round((Number(dims[2]) * w) / Number(dims[1])) : 800;
      return (
        <Image
          src={builder.width(w).url()}
          alt={value.alt || ""}
          width={w}
          height={h}
          sizes="(max-width: 768px) 100vw, 768px"
          className="rounded-lg"
        />
      );
    },
  },
};

const SOCIALS: { key: keyof FounderData; label: string }[] = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "website", label: "Website" },
];

const linkClass = "flex items-center gap-2 text-navy-700 hover:text-navy-900";

function FounderSection({ founder, first, priority }: { founder: FounderData; first: boolean; priority: boolean }) {
  const name = founder.name || OWNER_DEFAULT_NAME;
  const isOwner = OWNER_NAME.test(name);

  const photo = founder.photo ? urlForImage(founder.photo)?.width(640).height(640).fit("crop").url() : undefined;
  const photoSrc = photo || (isOwner ? "/founder.jpg" : undefined);

  const email = founder.email || (isOwner ? OWNER_EMAIL : undefined);
  const whatsapp = founder.whatsapp || (isOwner ? OWNER_WHATSAPP : undefined);
  const socials = SOCIALS.map((s) => ({ label: s.label, href: founder[s.key] as string | undefined })).filter(
    (s): s is { label: string; href: string } => !!s.href
  );

  const hasBio = !!founder.bio?.length;

  return (
    <section className={first ? "mt-8" : "mt-14 border-t border-navy-100 pt-12"}>
      <div className="flex flex-col items-start gap-6 sm:flex-row">
        {photoSrc && (
          <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-full bg-navy-100">
            <Image
              src={photoSrc}
              alt={founder.photo?.alt || `${name}, ${founder.role || "Founder of The Scholarship Circle"}`}
              fill
              className="object-cover"
              sizes="160px"
              priority={priority}
            />
          </div>
        )}

        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-900">{name}</h2>
          <p className="text-navy-500">{founder.role || OWNER_DEFAULT_ROLE}</p>

          <div className="mt-4 flex flex-col gap-2 text-sm">
            {email && (
              <a href={`mailto:${email}`} className={linkClass}>
                <Mail size={16} />
                {email}
              </a>
            )}

            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <MessageCircle size={16} />
                {isOwner && !founder.whatsapp ? "Official WhatsApp Channel" : "WhatsApp"}
              </a>
            )}

            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <ExternalLink size={16} />
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {founder.shortBio && <p className="mt-8 text-lg leading-8 text-gray-700">{founder.shortBio}</p>}

      {(hasBio || isOwner || !!founder.achievements?.length) && (
        <article className="prose prose-navy mt-8 max-w-none prose-headings:font-serif">
          {hasBio ? (
            <PortableText value={founder.bio!} components={bioComponents} />
          ) : isOwner ? (
            <OwnerFallbackBio />
          ) : null}

          {!!founder.achievements?.length && (
            <>
              <h3>Achievements</h3>
              <ul>
                {founder.achievements.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </>
          )}
        </article>
      )}
    </section>
  );
}

/** The text that was on the page before it was connected to Sanity. */
function OwnerFallbackBio() {
  return (
    <>
      <h3>Background</h3>

      <p>
        Muhammed J Bah is a Gambian undergraduate student studying
        in Indonesia on a fully funded scholarship. His experience
        studying abroad helped strengthen his interest in making
        educational opportunities easier for students to discover
        and understand.
      </p>

      <h3>Why The Scholarship Circle Was Created</h3>

      <p>
        Scholarship information is often scattered across university,
        government, foundation and program websites. Students may also
        encounter incomplete, outdated or misleading information while
        searching through social media and third-party platforms.
      </p>

      <p>
        The Scholarship Circle was created to bring useful opportunities
        together in one place while encouraging applicants to verify
        important details through the organization responsible for each
        opportunity.
      </p>

      <h3>Editorial Approach</h3>

      <p>
        The platform focuses on scholarships, fellowships, internships,
        exchange programs, research opportunities and practical
        application guidance. The aim is not simply to collect links,
        but to present information in a clearer and more useful format
        for students.
      </p>

      <p>
        The Scholarship Circle is independent and does not award
        scholarships or control admission decisions. Applicants are
        encouraged to confirm deadlines, eligibility, funding and
        application requirements with official providers before applying.
      </p>
    </>
  );
}

export default async function FounderPage() {
  const founders = await getFounders();
  // No Founder Page documents yet: show the original page so it is never blank.
  const list: FounderData[] = founders.length ? founders : [{}];

  return (
    <div className="container-page max-w-4xl py-10">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Founder" },
        ]}
      />

      <h1 className="mt-4 font-serif text-3xl font-bold text-navy-900">
        {list.length > 1 ? "Meet the Founders" : "Meet the Founder"}
      </h1>

      {list.map((founder, i) => (
        <FounderSection key={founder._id ?? "default"} founder={founder} first={i === 0} priority={i === 0} />
      ))}

      <p className="prose prose-navy mt-12 max-w-none">
        You can read more about how opportunities are reviewed in our{" "}
        <Link href="/editorial-policy">Editorial and Verification Policy</Link>.
      </p>
    </div>
  );
}
