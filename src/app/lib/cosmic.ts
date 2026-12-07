import { createBucketClient } from '@cosmicjs/sdk'
import { cache } from 'react'

interface FetchCosmicObjectParams {
  bucketSlug?: string
  readKey?: string
  type: string
  slug: string
  props?: string
  depth?: number
}

/** True when Cosmic returns a missing-object / empty-query response. */
export function isCosmicNotFound(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const e = error as { status?: number; message?: string }
  if (e.status === 404) return true
  if (typeof e.message === 'string' && /no objects found/i.test(e.message)) {
    return true
  }
  return false
}

export async function fetchCosmicObject({
  bucketSlug,
  readKey,
  type,
  slug,
  props = 'slug,title,metadata,type',
  depth = 1,
}: FetchCosmicObjectParams) {
  const cosmic = createBucketClient({
    bucketSlug: bucketSlug || process.env.COSMIC_BUCKET_SLUG!,
    readKey: readKey || process.env.COSMIC_READ_KEY!,
  })

  const data = await cosmic.objects
    .findOne({
      type,
      slug,
    })
    .props(props)
    .depth(depth)

  return data.object
}

/**
 * Fetch a Cosmic object, returning null if it does not exist.
 * Unexpected errors are still logged in development.
 */
export async function fetchCosmicObjectOrNull<T = Record<string, unknown>>(
  params: FetchCosmicObjectParams
): Promise<T | null> {
  try {
    return (await fetchCosmicObject(params)) as T
  } catch (error) {
    if (!isCosmicNotFound(error) && process.env.NODE_ENV === 'development') {
      console.error(
        `Error fetching Cosmic ${params.type}/${params.slug}:`,
        error
      )
    }
    return null
  }
}

interface FetchCosmicObjectsParams {
  bucketSlug?: string
  readKey?: string
  type: string
  props?: string
  depth?: number
  limit?: number
}

export async function fetchCosmicObjects({
  bucketSlug,
  readKey,
  type,
  props = 'slug,title,metadata,type',
  depth = 1,
  limit = 100,
}: FetchCosmicObjectsParams) {
  const cosmic = createBucketClient({
    bucketSlug: bucketSlug || process.env.COSMIC_BUCKET_SLUG!,
    readKey: readKey || process.env.COSMIC_READ_KEY!,
  })

  const data = await cosmic.objects
    .find({
      type,
    })
    .props(props)
    .depth(depth)
    .limit(limit)

  return data.objects
}

/** Request-deduped site-settings fetch used by layout + pages. */
export const getCachedSiteSettingsObject = cache(async () => {
  const fromDedicatedType = await fetchCosmicObjectOrNull({
    type: 'site-settings',
    slug: 'site-settings',
    props: 'slug,title,metadata,type',
    depth: 1,
  })
  if (fromDedicatedType) return fromDedicatedType
  return fetchCosmicObjectOrNull({
    type: 'pages',
    slug: 'site-settings',
    props: 'slug,title,metadata,type',
    depth: 1,
  })
})
