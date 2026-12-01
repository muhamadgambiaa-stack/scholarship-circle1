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
  name?: string;
  role?: string;
  photo?: SanityImage & { alt?: string };
  shortBio?: string;
  bio?: PortableTextBlock[];
  achievements?: string[];
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
  seoTitle?: string;
  seoDescription?: string;
}

const founderQuery = `*[_type == "founderPage"] | order(_updatedAt desc)[0]{
  name, role, photo, shortBio, bio, achievements,
  linkedin, facebook, instagram, youtube, website,
  seoTitle, seoDescription
}`;

async function getFounder(): Promise<FounderData | null> {
  return client.fetch<FounderData | null>(founderQuery).catch(() => null);
}

const DEFAULT_TITLE = "Founder: Muhammed J Bah";
const DEFAULT_DESCRIPTION =
  "Meet Muhammed J Bah, founder of The Scholarship Circle, and learn why he created the platform for students searching for scholarship opportunities.";

export async function generateMetadata(): Promise<Metadata> {
  const founder = await getFounder();
  return buildMetadata({
    title: founder?.seoTitle || DEFAULT_TITLE,
    description: founder?.seoDescription || DEFAULT_DESCRIPTION,
    path: "/founder",
  });
}

/** Images inside the biography keep their natural proportions. */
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

export default async function FounderPage() {
  const founder = await getFounder();

  const photo = founder?.photo ? urlForImage(founder.photo)?.width(640).height(640).fit("crop").url() : undefined;
  const socials = SOCIALS.map((s) => ({ label: s.label, href: founder?.[s.key] as string | undefined })).filter(
    (s): s is { label: string; href: string } => !!s.href
  );
  const hasBio = !!founder?.bio?.length;

  return (
    <div className="container-page max-w-4xl py-10">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Founder" },
        ]}
      />

      <h1 className="mt-4 font-serif text-3xl font-bold text-navy-900">
        Meet the Founder
      </h1>

      <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row">
        <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-full bg-navy-100">
          <Image
            src={photo || "/founder.jpg"}
            alt={founder?.photo?.alt || "Muhammed J Bah, Founder of The Scholarship Circle"}
            fill
            className="object-cover"
            sizes="160px"
            priority
          />
        </div>

        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-900">
            {founder?.name || "Muhammed J Bah"}
          </h2>

          <p className="text-navy-500">
            {founder?.role || "Founder, The Scholarship Circle"}
          </p>

          <div className="mt-4 flex flex-col gap-2 text-sm">
            <a
              href="mailto:muhammedjbah84@gmail.com"
              className="flex items-center gap-2 text-navy-700 hover:text-navy-900"
            >
              <Mail size={16} />
              muhammedjbah84@gmail.com
            </a>

            <a
              href="https://www.whatsapp.com/channel/0029VbAizC41NCrYce9fJ03i"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-navy-700 hover:text-navy-900"
            >
              <MessageCircle size={16} />
              Official WhatsApp Channel
            </a>

            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-navy-700 hover:text-navy-900"
              >
                <ExternalLink size={16} />
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {founder?.shortBio && (
        <p className="mt-8 text-lg leading-8 text-gray-700">{founder.shortBio}</p>
      )}

      <article className="prose prose-navy mt-10 max-w-none prose-headings:font-serif">
        {hasBio ? (
          <PortableText value={founder!.bio!} components={bioComponents} />
        ) : (
          <>
            <h2>Background</h2>

            <p>
              Muhammed J Bah is a Gambian undergraduate student studying
              in Indonesia on a fully funded scholarship. His experience
              studying abroad helped strengthen his interest in making
              educational opportunities easier for students to discover
              and understand.
            </p>

            <h2>Why The Scholarship Circle Was Created</h2>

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

            <h2>Editorial Approach</h2>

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
        )}

        {!!founder?.achievements?.length && (
          <>
            <h2>Achievements</h2>
            <ul>
              {founder.achievements.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </>
        )}

        <p>
          You can read more about how opportunities are reviewed in our{" "}
          <Link href="/editorial-policy">
            Editorial and Verification Policy
          </Link>.
        </p>
      </article>
    </div>
  );
}
