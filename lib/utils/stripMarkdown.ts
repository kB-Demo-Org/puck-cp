// Helper function to strip HTML/markdown from text
export function stripMarkdown(text: string): string {
  let result = text;

  // Run link removal multiple times to handle consecutive links
  for (let i = 0; i < 3; i++) {
    result = result.replace(/\[([^\]]*)\]\([^)]+\)/g, '$1');
  }

  return result
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/\[([^\]]+)\]/g, '$1') // Remove any remaining brackets [text]
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold **text**
    .replace(/__([^_]+)__/g, '$1') // Remove bold __text__
    .replace(/\*([^*]+)\*/g, '$1') // Remove italic *text*
    .replace(/_([^_]+)_/g, '$1') // Remove italic _text_
    .replace(/`([^`]+)`/g, '$1') // Remove code `text`
    .replace(/#{1,6}\s/g, '') // Remove heading markers
    .replace(/\[([^\]]*)\]\([^)]*$/g, '$1') // Remove incomplete links at end [text](url...
    .replace(/\[([^\]]*)\([^)]*$/g, '$1') // Remove incomplete links without closing bracket [text(url...
    .replace(/\[([^\]]*)$/g, '') // Remove incomplete bracket at end [text...
    .replace(/\n/g, ' ') // Replace newlines with spaces
    .replace(/\s+/g, ' ') // Collapse multiple spaces
    .trim();
}
