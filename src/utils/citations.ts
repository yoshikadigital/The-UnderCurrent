import { Investigation } from '../types';

export type CitationFormat = 'apa' | 'chicago' | 'bibtex';

function extractYear(dateStr: string): string {
  const match = dateStr.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '2026';
}

function formatAuthorApa(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  const last = parts[parts.length - 1];
  const initials = parts
    .slice(0, -1)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join(' ');
  return `${last}, ${initials}`;
}

export function generateCitation(inv: Investigation, format: CitationFormat): string {
  const year = extractYear(inv.publishedDate);
  const archivalCode = `UC-${year}-${inv.issueNumber.replace(/\D/g, '').padStart(3, '0')}`;
  const citeKey = `undercurrent${year}_${inv.slug.split('-')[0]}`;

  if (format === 'apa') {
    const authors =
      inv.authors.length === 1
        ? formatAuthorApa(inv.authors[0])
        : `${inv.authors.slice(0, -1).map(formatAuthorApa).join(', ')}, & ${formatAuthorApa(
            inv.authors[inv.authors.length - 1]
          )}`;
    return `${authors} (${year}). ${inv.title}. The Undercurrent, ${inv.issueNumber} (${archivalCode}). ISSN 2994-8120. https://theundercurrent.org/#/article/${inv.slug}`;
  }

  if (format === 'chicago') {
    const authors =
      inv.authors.length === 1
        ? inv.authors[0]
        : `${inv.authors.slice(0, -1).join(', ')}, and ${inv.authors[inv.authors.length - 1]}`;
    return `${authors}. “${inv.title}.” The Undercurrent, ${inv.issueNumber} (${inv.publishedDate}). Ref. ${archivalCode}. ISSN 2994-8120.`;
  }

  const bibAuthors = inv.authors.join(' and ');
  return `@article{${citeKey},
  author  = {${bibAuthors}},
  title   = {${inv.title}},
  journal = {The Undercurrent},
  number  = {${inv.issueNumber}},
  year    = {${year}},
  issn    = {2994-8120},
  note    = {Ref. ${archivalCode} · ${inv.provenance}},
  url     = {https://theundercurrent.org/#/article/${inv.slug}}
}`;
}

export function exportBibliographyText(items: Investigation[], format: CitationFormat): string {
  return items.map((inv) => generateCitation(inv, format)).join('\n\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8;'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSvgElement(svgEl: SVGSVGElement | null, filename: string): boolean {
  if (!svgEl) return false;
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  const serialized = new XMLSerializer().serializeToString(clone);
  downloadTextFile(filename, serialized, 'image/svg+xml;charset=utf-8;');
  return true;
}
