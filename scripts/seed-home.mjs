/**
 * Idempotent Cosmic seed for the home page "How BRYTE helps" section and stats.
 * Points are an <ol>; each <li> starts with a <strong> title.
 * Usage: node --env-file=.env scripts/seed-home.mjs
 */
import { createBucketClient } from "@cosmicjs/sdk";

const bucketSlug = process.env.COSMIC_BUCKET_SLUG;
const readKey = process.env.COSMIC_READ_KEY;
const writeKey = process.env.COSMIC_WRITE_KEY;

if (!bucketSlug || !readKey || !writeKey) {
  console.error("Missing COSMIC_BUCKET_SLUG, COSMIC_READ_KEY, or COSMIC_WRITE_KEY");
  process.exit(1);
}

const cosmic = createBucketClient({ bucketSlug, readKey, writeKey });

const EMPTY_LISTS = { images: [], people: [], tutor_resources: [], links: [] };

const SECTIONS = [
  {
    slug: "home-how-bryte-helps",
    previousSlugs: ["home-how-it-works"],
    title: "Home How BRYTE Helps",
    metadata: {
      header: "How BRYTE helps",
      body_text: [
        "<p>A tutor who comes to your home, gets to know your child, and stays.</p>",
        "<ol>",
        "<li><strong>We come to you</strong> A Brown student tutors your child at home, or at a library nearby. No travel needed.</li>",
        "<li><strong>One-on-one, every week</strong> Your child gets about three hours of focused help each week with homework, reading, and English.</li>",
        "<li><strong>Help for the whole family</strong> Brothers and sisters can have tutors too, and your family is welcome at BRYTE events all year.</li>",
        "<li><strong>Someone who stays</strong> Tutors commit to at least a year, so your child has a mentor and friend who really knows them.</li>",
        "</ol>",
      ].join(""),
      ...EMPTY_LISTS,
    },
  },
  {
    slug: "home-stats",
    previousSlugs: [],
    title: "Home - Stats",
    metadata: {
      header: null,
      body_text:
        "<p>130+ tutees helped each semester &amp; 1500+ students tutored since 2006</p>",
      ...EMPTY_LISTS,
    },
  },
];

async function findSection(slug) {
  try {
    const res = await cosmic.objects
      .findOne({ type: "sections", slug })
      .props("id")
      .depth(0);
    return res.object;
  } catch {
    return null;
  }
}

async function upsert(section) {
  const { previousSlugs, ...data } = section;
  let existing = await findSection(data.slug);
  for (const slug of previousSlugs) {
    if (existing) break;
    existing = await findSection(slug);
  }

  if (existing) {
    await cosmic.objects.updateOne(existing.id, data);
    console.log(`updated sections/${data.slug}`);
  } else {
    await cosmic.objects.insertOne({ type: "sections", ...data });
    console.log(`created sections/${data.slug}`);
  }
}

async function main() {
  for (const section of SECTIONS) {
    await upsert(section);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
