/**
 * Idempotent Cosmic seed for the Community Partners page.
 * Usage: node --env-file=.env scripts/seed-partners.mjs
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

const INTRO = {
  slug: "how-we-work-together",
  title: "How We Work Together",
  header: "How We Work Together",
  body: "<p>BRYTE works alongside organizations across Providence that share our commitment to refugee youth and families. Experts from these groups lead volunteer trainings and advise our team every semester, and they have been invaluable to our success as an organization.</p>",
  imageSlugs: [],
};

const PARTNERS = [
  {
    slug: "camp-ryse",
    title: "Camp RYSE",
    header: "Camp RYSE",
    body: "<p>Camp RYSE, formerly known as BRYTE Camp, was founded in 2011 by college students, refugee youth, and community partners. Each summer it brings together 80-100 refugee youth in Providence for five weeks of creative, student-centered learning and leadership development.</p><p>Camp is run every year by a majority-refugee staff, many of whom are high school and college students who grew up in the program.</p>",
    imageSlugs: ["ryse1", "ryse2"],
  },
  {
    slug: "partner-dorcas-international",
    title: "Dorcas International Institute of Rhode Island",
    header: "Dorcas International Institute of Rhode Island",
    body: "<p>Rhode Island's longtime refugee resettlement and immigrant services agency, offering resettlement support, English classes, and legal services. Dorcas International helps prepare our tutors to support newly arrived families.</p>",
    imageSlugs: [],
  },
  {
    slug: "partner-refugee-dream-center",
    title: "Refugee Dream Center",
    header: "Refugee Dream Center",
    body: "<p>A Providence nonprofit supporting refugee families with case management, education, and youth programs. The Refugee Dream Center partners with Camp RYSE to support the strong refugee community in Providence.</p>",
    imageSlugs: [],
  },
  {
    slug: "partner-womens-refugee-care",
    title: "Women's Refugee Care",
    header: "Women's Refugee Care",
    body: "<p>A Providence organization supporting refugee women and their families through community programs and advocacy, and a trusted advisor to BRYTE on working with families at home.</p>",
    imageSlugs: [],
  },
  {
    slug: "partner-warren-alpert",
    title: "Warren Alpert Medical School of Brown University",
    header: "Warren Alpert Medical School",
    body: "<p>Brown's medical school shares its expertise with BRYTE through volunteer trainings and advising, helping our tutors support the health and wellbeing of the youth they work with.</p>",
    imageSlugs: [],
  },
  {
    slug: "partner-providence-public-schools",
    title: "Providence Public School District",
    header: "Providence Public School District",
    body: "<p>Historically, BRYTE partnered with the Providence Public School District to provide strong support for our students in the classroom and at home.</p>",
    imageSlugs: [],
  },
];

const SLIDESHOW_IMAGES = ["group", "ryse1", "soccer", "ryse2", "hiking"];

async function findBySlug(type, slug) {
  try {
    const { object } = await cosmic.objects
      .findOne({ type, slug })
      .props("id,slug,title,metadata")
      .depth(0);
    return object;
  } catch {
    return null;
  }
}

async function upsertObject({ type, slug, title, metadata }) {
  const existing = await findBySlug(type, slug);
  if (existing) {
    await cosmic.objects.updateOne(existing.id, { title, metadata });
    console.log(`updated ${type}/${slug}`);
    return existing;
  }
  const created = await cosmic.objects.insertOne({ title, type, slug, metadata });
  console.log(`created ${type}/${slug}`);
  return created.object;
}

async function loadImageMap() {
  const { objects } = await cosmic.objects
    .find({ type: "image" })
    .props("id,slug")
    .depth(0)
    .limit(200);
  return new Map((objects || []).map((obj) => [obj.slug, obj.id]));
}

function sectionMetadata(entry, imageMap) {
  return {
    header: entry.header,
    body_text: entry.body,
    images: entry.imageSlugs.map((slug) => imageMap.get(slug)).filter(Boolean),
    people: [],
    tutor_resources: [],
    links: [],
  };
}

async function main() {
  const imageMap = await loadImageMap();

  const sectionIds = [];
  for (const entry of [INTRO, ...PARTNERS]) {
    const obj = await upsertObject({
      type: "sections",
      slug: entry.slug,
      title: entry.title,
      metadata: sectionMetadata(entry, imageMap),
    });
    sectionIds.push(obj.id);
  }

  const page = await findBySlug("pages", "community-partners");
  await upsertObject({
    type: "pages",
    slug: "community-partners",
    title: page?.title || "Community Partners",
    metadata: { ...(page?.metadata || {}), sections: sectionIds, images: [] },
  });

  const slideshow = await findBySlug("sections", "slideshow");
  await upsertObject({
    type: "sections",
    slug: "slideshow",
    title: slideshow?.title || "Slideshow",
    metadata: {
      ...(slideshow?.metadata || {}),
      header: "Moments with our partners",
      images: SLIDESHOW_IMAGES.map((slug) => imageMap.get(slug)).filter(Boolean),
    },
  });

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
