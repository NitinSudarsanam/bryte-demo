import { createBucketClient } from '@cosmicjs/sdk'
import { unstable_cache } from 'next/cache'

interface FetchCosmicObjectParams {
  bucketSlug?: string
  readKey?: string
  type: string
  slug: string
  props?: string
  depth?: number
}

async function _fetchCosmicObject({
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
    .findOne({ type, slug })
    .props(props)
    .depth(depth)

  return data.object
}

export function fetchCosmicObject(params: FetchCosmicObjectParams) {
  return unstable_cache(
    () => _fetchCosmicObject(params),
    [JSON.stringify(params)],
    { tags: ['cosmic'] }
  )()
}

interface FetchCosmicObjectsParams {
  bucketSlug?: string
  readKey?: string
  type: string
  props?: string
  depth?: number
  limit?: number
}

async function _fetchCosmicObjects({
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
    .find({ type })
    .props(props)
    .depth(depth)
    .limit(limit)

  return data.objects
}

export function fetchCosmicObjects(params: FetchCosmicObjectsParams) {
  return unstable_cache(
    () => _fetchCosmicObjects(params),
    [JSON.stringify(params)],
    { tags: ['cosmic'] }
  )()
}

