import { createId } from '@paralleldrive/cuid2';
import { nanoid } from 'nanoid';

/**
 * Generate a unique subdomain for containers
 * Format: {container-name}-{random}.{server.wildcardDomain}
 * Example: nginx-x7k2p.jkt1.podnesia.com
 */
export function generateSubdomain(containerName: string, wildcardDomain: string): string {
  // Sanitize container name: lowercase, alphanumeric, replace spaces with dash
  const sanitizedName = containerName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 20); // Limit length to prevent very long domains

  // Generate random suffix (8 characters)
  const randomSuffix = nanoid(8);

  // Combine: sanitizedName + randomSuffix + wildcardDomain
  return `${sanitizedName}-${randomSuffix}.${wildcardDomain}`;
}

/**
 * Validate custom domain format
 */
export function validateCustomDomain(domain: string): boolean {
  const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return domainRegex.test(domain);
}

/**
 * Check if a domain is a subdomain of a wildcard domain
 */
export function isSubdomainOfWildcard(domain: string, wildcardDomain: string): boolean {
  return domain.endsWith(`.${wildcardDomain}`);
}

/**
 * Sanitize and validate container name
 */
export function sanitizeContainerName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}