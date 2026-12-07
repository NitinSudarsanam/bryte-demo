/**
 * Idempotent Cosmic seed for Events, home slideshow, site-settings, and FAQ typo.
 * Usage: node --env-file=.env scripts/seed-events.mjs
 */
import { createBucketClient } from "@cosmicjs/sdk";

const bucketSlug = process.env.COSMIC_BUCKET_SLUG;
const readKey = process.env.COSMIC_READ_KEY;
const writeKey = process.env.COSMIC_WRITE_KEY;

if (!bucketSlug || !readKey || !writeKey) {
  console.error(
    "Missing COSMIC_BUCKET_SLUG, COSMIC_READ_KEY, or COSMIC_WRITE_KEY"
  );
  process.exit(1);
}

const cosmic = createBucketClient({ bucketSlug, readKey, writeKey });

const IMAGE_SLUGS = {
  scienceday1: "scienceday1",
  scienceday2: "scienceday2",
  students1: "students1",
  students2: "students2",
  students3: "students3",
  graduation1: "graduation1",
  bryteboard1: "bryteboard1",
  group: "group",
  soccer: "soccer",
  hiking: "hiking",
  ryse1: "ryse1",
};

const EVENTS = [
  {
    slug: "event-science-career-day",
    title: "Science & Career Day",
    header: "Science & Career Day",
    body: `<p>Science &amp; Career Day invites BRYTE youth and tutors to explore hands-on experiments, meet local mentors, and learn about paths into STEM and creative careers.</p><p>Stations range from chemistry demos to medicine-meets-art activities, with Brown students and community partners guiding every table.</p>`,
    imageSlugs: ["scienceday1", "scienceday2"],
  },
  {
    slug: "event-annual-ice-skating",
    title: "Annual Ice Skating",
    header: "Annual Ice Skating",
    body: `<p>Our annual ice skating outing brings tutors and youth together off campus for a fun winter afternoon on the ice.</p><p>Whether you're a first-timer or a seasoned skater, it's a chance to cheer each other on, share cocoa, and build friendships beyond tutoring hours.</p>`,
    imageSlugs: ["students2", "soccer"],
  },
  {
    slug: "event-movie-night",
    title: "Movie Night",
    header: "Movie Night",
    body: `<p>Movie Night is a cozy community gathering for BRYTE families, youth, and tutors, with snacks, blankets, and a film chosen with everyone in mind.</p><p>It's one of our favorite ways to unwind together and celebrate the friendships that form through tutoring.</p>`,
    imageSlugs: ["students1", "students3"],
  },
  {
    slug: "event-bryte-graduation",
    title: "BRYTE Graduation",
    header: "BRYTE Graduation",
    body: `<p>BRYTE Graduation honors youth who have grown through tutoring, mentoring, and enrichment over the year.</p><p>Families, tutors, and friends gather to celebrate certificates, speeches, and the community that made the year possible.</p>`,
    imageSlugs: ["graduation1"],
  },
  {
    slug: "event-tutor-training",
    title: "New Tutor and Returning Tutor Training",
    header: "New Tutor and Returning Tutor Training",
    body: `<p>Before the tutoring year begins, new and returning tutors train together on BRYTE's model, trauma-informed mentoring, lesson planning, and family partnership.</p><p>Training sets expectations for the semester and connects tutors with coordinators and peers they'll lean on all year.</p>`,
    imageSlugs: ["bryteboard1", "group"],
  },
];

async function findBySlug(type, slug) {
  try {
    const res = await cosmic.objects
      .findOne({ type, slug })
      .props("id,slug,title,metadata")
      .depth(0);
    return res.object || null;
  } catch {
    return null;
  }
}

async function upsertObject({ type, slug, title, metadata }) {
  const existing = await findBySlug(type, slug);
  if (existing) {
    const updated = await cosmic.objects.updateOne(existing.id, {
      title,
      metadata,
    });
    console.log(`updated ${type}/${slug} (${existing.id})`);
    return updated.object || existing;
  }
  const created = await cosmic.objects.insertOne({
    title,
    type,
    slug,
    metadata,
  });
  console.log(`created ${type}/${slug} (${created.object?.id})`);
  return created.object;
}

async function ensureSiteSettingsType() {
  try {
    await cosmic.objectTypes.findOne("site-settings");
    console.log("site-settings type exists");
    return;
  } catch {
    // create below
  }

  await cosmic.objectTypes.insertOne({
    title: "Site Settings",
    slug: "site-settings",
    metafields: [
      { title: "Org name", key: "org_name", type: "text", required: false },
      {
        title: "Footer blurb",
        key: "footer_blurb",
        type: "textarea",
        required: false,
      },
      {
        title: "Contact email",
        key: "contact_email",
        type: "text",
        required: false,
      },
      { title: "Donate URL", key: "donate_url", type: "text", required: false },
      {
        title: "Donate title",
        key: "donate_title",
        type: "text",
        required: false,
      },
      {
        title: "Donate subtitle",
        key: "donate_subtitle",
        type: "text",
        required: false,
      },
      {
        title: "Donate button label",
        key: "donate_button_label",
        type: "text",
        required: false,
      },
      {
        title: "CTA Join label",
        key: "cta_join_label",
        type: "text",
        required: false,
      },
      {
        title: "CTA Calendar label",
        key: "cta_calendar_label",
        type: "text",
        required: false,
      },
      {
        title: "CTA Donate label",
        key: "cta_donate_label",
        type: "text",
        required: false,
      },
    ],
  });
  console.log("created site-settings object type");
}

async function loadImageMap() {
  const res = await cosmic.objects
    .find({ type: "image" })
    .props("id,slug,title,metadata")
    .depth(0)
    .limit(100);
  const map = new Map();
  for (const obj of res.objects || []) {
    if (obj.slug) map.set(obj.slug, obj.id);
  }
  return map;
}

async function fixFaqTypo() {
  const faq = await findBySlug(
    "sections",
    "i-want-to-tutor-for-byrte-where-can-i-start"
  );
  if (!faq) {
    console.log("FAQ section not found; skipping typo fix");
    return;
  }
  const header = String(faq.metadata?.header || "");
  const title = String(faq.title || "");
  const body = String(faq.metadata?.body_text || "");
  const nextHeader = header.replace(/BYRTE/g, "BRYTE");
  const nextTitle = title.replace(/BYRTE/g, "BRYTE");
  const nextBody = body.replace(/BYRTE/g, "BRYTE");
  if (
    nextHeader === header &&
    nextTitle === title &&
    nextBody === body
  ) {
    console.log("FAQ typo already fixed");
    return;
  }
  await cosmic.objects.updateOne(faq.id, {
    title: nextTitle,
    metadata: {
      ...faq.metadata,
      header: nextHeader,
      body_text: nextBody,
    },
  });
  console.log("fixed BYRTE -> BRYTE in FAQ section");
}

async function main() {
  console.log("Seeding Cosmic content…");
  const imageMap = await loadImageMap();
  for (const [key, slug] of Object.entries(IMAGE_SLUGS)) {
    if (!imageMap.has(slug)) {
      console.warn(`Missing image object slug "${slug}" (needed for ${key})`);
    }
  }

  const eventSectionIds = [];
  for (const event of EVENTS) {
    const imageIds = event.imageSlugs
      .map((slug) => imageMap.get(slug))
      .filter(Boolean);
    const obj = await upsertObject({
      type: "sections",
      slug: event.slug,
      title: event.title,
      metadata: {
        header: event.header,
        body_text: event.body,
        images: imageIds,
        people: [],
        tutor_resources: [],
        links: [],
      },
    });
    eventSectionIds.push(obj.id);
  }

  const allEventImages = [
    ...new Set(
      EVENTS.flatMap((e) => e.imageSlugs.map((s) => imageMap.get(s)).filter(Boolean))
    ),
  ];

  await upsertObject({
    type: "pages",
    slug: "events",
    title: "Events",
    metadata: {
      title: "Events",
      sections: eventSectionIds,
      images: allEventImages,
    },
  });

  const slideshowImageIds = [
    "group",
    "soccer",
    "hiking",
    "students3",
    "scienceday1",
    "ryse1",
  ]
    .map((slug) => imageMap.get(slug))
    .filter(Boolean);

  await upsertObject({
    type: "sections",
    slug: "home-slideshow",
    title: "Home Slideshow",
    metadata: {
      header: "BRYTE in action",
      body_text: "<p>Scenes from tutoring, enrichment, and community events.</p>",
      images: slideshowImageIds,
      people: [],
      tutor_resources: [],
      links: [],
    },
  });

  await ensureSiteSettingsType();
  await upsertObject({
    type: "site-settings",
    slug: "site-settings",
    title: "Site Settings",
    metadata: {
      org_name: "BRYTE",
      footer_blurb:
        "Brown Refugee Youth Tutoring & Enrichment. Tutoring and mentoring with refugee youth in Providence.",
      contact_email: "bryte@brown.edu",
      donate_url: "https://go.brown.edu/BRYTE_Gifts",
      donate_title: "Support BRYTE",
      donate_subtitle: "Help us continue our mission by making a gift.",
      donate_button_label: "Donate to BRYTE",
      cta_join_label: "Join Us",
      cta_calendar_label: "View Calendar",
      cta_donate_label: "Donate",
    },
  });

  await fixFaqTypo();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
