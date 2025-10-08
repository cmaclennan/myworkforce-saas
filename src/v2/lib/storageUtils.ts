import { supabase } from './supabaseClient'

/**
 * Get a signed URL for a file in storage
 * @param bucket - The storage bucket name
 * @param filePath - The path to the file in the bucket
 * @param expiresIn - Expiry time in seconds (default: 1 hour)
 * @returns The signed URL or null if error
 */
export async function getSignedUrl(bucket: string, filePath: string, expiresIn: number = 3600): Promise<string | null> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, expiresIn)
    
    if (error) {
      console.error('Error creating signed URL:', error)
      return null
    }
    
    return data.signedUrl
  } catch (error) {
    console.error('Error creating signed URL:', error)
    return null
  }
}

/**
 * Get a public URL for a file in storage (for public buckets)
 * @param bucket - The storage bucket name
 * @param filePath - The path to the file in the bucket
 * @returns The public URL
 */
export function getPublicUrl(bucket: string, filePath: string): string {
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath)
  
  return publicUrl
}

/**
 * Get the appropriate URL for a file based on bucket type
 * @param bucket - The storage bucket name
 * @param filePath - The path to the file in the bucket
 * @param expiresIn - Expiry time in seconds for signed URLs (default: 1 hour)
 * @returns The appropriate URL (signed for private buckets, public for public buckets)
 */
export async function getFileUrl(bucket: string, filePath: string, expiresIn: number = 3600): Promise<string> {
  if (bucket === 'references') {
    // References bucket is public
    return getPublicUrl(bucket, filePath)
  } else {
    // Documents and training buckets are private - use signed URLs
    const signedUrl = await getSignedUrl(bucket, filePath, expiresIn)
    if (signedUrl) {
      return signedUrl
    }
    
    // Fallback to public URL if signed URL fails
    console.warn('Failed to create signed URL, falling back to public URL')
    return getPublicUrl(bucket, filePath)
  }
}

/**
 * Extract bucket and file path from a Supabase storage URL
 * @param url - The Supabase storage URL
 * @returns Object with bucket and filePath, or null if URL is invalid
 */
export function parseStorageUrl(url: string): { bucket: string; filePath: string } | null {
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split('/')
    
    // Expected format: /storage/v1/object/public/{bucket}/{filePath}
    // or /storage/v1/object/sign/{bucket}/{filePath}
    if (pathParts.length >= 6 && pathParts[1] === 'storage' && pathParts[2] === 'v1' && pathParts[3] === 'object') {
      // pathParts[4] is either 'public' or 'sign'
      const bucket = pathParts[5]  // The actual bucket name
      const filePath = pathParts.slice(6).join('/')  // Everything after the bucket
      return { bucket, filePath }
    }
    
    return null
  } catch (error) {
    console.error('Error parsing storage URL:', error)
    return null
  }
}
