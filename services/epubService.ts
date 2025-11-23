
import type { Book, Chapter } from '../types';
import JSZip from 'jszip';

const CHUNK_SIZE = 3500;

const cleanText = (htmlString: string): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  
  // Remove ruby annotations which can clutter text
  doc.querySelectorAll('rt, rp').forEach(el => el.remove());

  // Replace <br> tags with newlines
  doc.querySelectorAll('br').forEach(el => {
      el.replaceWith('\n');
  });

  // Inject newlines after block-level elements to ensure they don't merge
  const blockTags = ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote', 'tr'];
  blockTags.forEach(tag => {
      doc.querySelectorAll(tag).forEach(el => {
          el.appendChild(doc.createTextNode('\n\n'));
      });
  });

  // Extract text content
  let text = doc.body.textContent || '';

  // Normalize whitespace: 
  // 1. Replace multiple newlines with exactly two
  // 2. Trim whitespace
  text = text.replace(/\n\s*\n/g, '\n\n').trim();
  
  return text;
};

const chunkText = (text: string): string[] => {
  const chunks: string[] = [];
  let remainingText = text;
  while (remainingText.length > 0) {
    if (remainingText.length <= CHUNK_SIZE) {
      chunks.push(remainingText);
      break;
    }

    let chunkEnd = CHUNK_SIZE;
    // Try to split at a double newline (paragraph break) first
    const paragraphBreak = remainingText.lastIndexOf('\n\n', CHUNK_SIZE);
    
    if (paragraphBreak > CHUNK_SIZE / 2) {
      chunkEnd = paragraphBreak + 2; // Include the newlines
    } else {
        // Fallback to sentence breaks
        const chineseSentenceBreak = remainingText.lastIndexOf('。', CHUNK_SIZE);
        const englishSentenceBreak = remainingText.lastIndexOf('. ', CHUNK_SIZE);
        
        const sentenceBreak = Math.max(chineseSentenceBreak, englishSentenceBreak);

        if (sentenceBreak > CHUNK_SIZE / 2) {
          chunkEnd = sentenceBreak + 1;
        }
        // If no good sentence break, we default to CHUNK_SIZE (hard split) which is rare
    }
    
    chunks.push(remainingText.substring(0, chunkEnd));
    remainingText = remainingText.substring(chunkEnd);
  }
  return chunks.filter(c => c.trim().length > 0);
};


export const parseEpub = async (file: File): Promise<Book> => {
  const zip = await JSZip.loadAsync(file);
  const parser = new DOMParser();

  const containerFile = zip.file('META-INF/container.xml');
  if (!containerFile) throw new Error('META-INF/container.xml not found in EPUB.');
  const containerXml = await containerFile.async('string');
  const containerDoc = parser.parseFromString(containerXml, 'application/xml');
  const contentFilePath = containerDoc.getElementsByTagName('rootfile')[0]?.getAttribute('full-path');
  if (!contentFilePath) throw new Error('Could not find content.opf path in container.xml.');
  
  const contentFileDir = contentFilePath.includes('/') ? contentFilePath.substring(0, contentFilePath.lastIndexOf('/')) : '';

  const contentFile = zip.file(contentFilePath);
  if (!contentFile) throw new Error(`${contentFilePath} not found in EPUB.`);
  const contentXml = await contentFile.async('string');
  const contentDoc = parser.parseFromString(contentXml, 'application/xml');

  const title = contentDoc.querySelector('metadata > dc\\:title')?.textContent || 'Untitled';
  const author = contentDoc.querySelector('metadata > dc\\:creator')?.textContent || 'Unknown Author';

  const manifestItems: { [id: string]: { href: string; 'media-type': string } } = {};
  contentDoc.querySelectorAll('manifest > item').forEach(item => {
    const id = item.getAttribute('id');
    const href = item.getAttribute('href');
    const mediaType = item.getAttribute('media-type');
    if (id && href && mediaType) {
      manifestItems[id] = { href, 'media-type': mediaType };
    }
  });

  const spineRefs = Array.from(contentDoc.querySelectorAll('spine > itemref')).map(item => item.getAttribute('idref')).filter(Boolean) as string[];

  const chapters: Chapter[] = [];
  for (const idref of spineRefs) {
    const manifestItem = manifestItems[idref];
    if (manifestItem && manifestItem['media-type'] === 'application/xhtml+xml') {
      const chapterPath = contentFileDir ? `${contentFileDir}/${manifestItem.href}` : manifestItem.href;
      const chapterFile = zip.file(chapterPath);

      if (chapterFile) {
        const chapterHtml = await chapterFile.async('string');
        const chapterText = cleanText(chapterHtml);
        
        const chapterDoc = parser.parseFromString(chapterHtml, 'text/html');
        const titleElement = chapterDoc.querySelector('h1, h2, h3, h4');
        const chapterTitle = titleElement?.textContent?.trim() || `Chapter ${chapters.length + 1}`;

        if (chapterText.length > 50) {
            const chunks = chunkText(chapterText);
            chapters.push({
              id: idref,
              title: chapterTitle,
              originalContent: chapterText,
              translatedContent: '',
              chunks,
              translatedChunks: [],
            });
        }
      }
    }
  }

  // Generate a simple ID based on title and current time to ensure uniqueness
  const bookId = `${title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}`;

  return { id: bookId, title, author, chapters, lastUpdated: Date.now() };
};

export const generateEpub = async (book: Book): Promise<Blob> => {
  const zip = new JSZip();
  
  // mimetype file must be first and uncompressed
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // Container XML
  zip.file('META-INF/container.xml', `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
   <rootfiles>
      <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
   </rootfiles>
</container>`);

  const folder = zip.folder('OEBPS');
  if (!folder) throw new Error("Could not create OEBPS folder");

  // CSS
  folder.file('styles.css', `
    body { font-family: serif; line-height: 1.6; padding: 0 1em; }
    h1, h2, h3 { text-align: center; margin-bottom: 1em; color: #333; }
    p { margin-bottom: 1em; text-indent: 1.5em; text-align: justify; }
  `);

  let manifest = '';
  let spine = '';
  let navMap = '';
  
  const escapeXml = (unsafe: string) => {
    return unsafe.replace(/&/g, '&amp;')
                 .replace(/</g, '&lt;')
                 .replace(/>/g, '&gt;')
                 .replace(/"/g, '&quot;')
                 .replace(/'/g, '&apos;');
  };

  book.chapters.forEach((chapter, index) => {
    const id = `chap${index + 1}`;
    const href = `${id}.xhtml`;
    const title = chapter.title || `Chapter ${index + 1}`;
    const safeTitle = escapeXml(title);
    
    // Process content into paragraphs
    const content = chapter.translatedContent
      ? chapter.translatedContent
          .split(/\n\s*\n/) // Split by double newlines
          .filter(p => p.trim().length > 0)
          .map(p => `<p>${escapeXml(p.trim())}</p>`)
          .join('\n')
      : '<p>Content not available</p>';

    const xhtml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${safeTitle}</title>
  <link rel="stylesheet" type="text/css" href="styles.css" />
</head>
<body>
  <h1>${safeTitle}</h1>
  ${content}
</body>
</html>`;

    folder.file(href, xhtml);

    manifest += `<item id="${id}" href="${href}" media-type="application/xhtml+xml" />\n`;
    spine += `<itemref idref="${id}" />\n`;
    navMap += `<navPoint id="nav${index + 1}" playOrder="${index + 1}">
      <navLabel><text>${safeTitle}</text></navLabel>
      <content src="${href}" />
    </navPoint>\n`;
  });

  // content.opf
  const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="2.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf">
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:creator>${escapeXml(book.author)}</dc:creator>
    <dc:language>en</dc:language>
    <dc:identifier id="BookId" opf:scheme="UUID">urn:uuid:12345</dc:identifier>
  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="css" href="styles.css" media-type="text/css"/>
    ${manifest}
  </manifest>
  <spine toc="ncx">
    ${spine}
  </spine>
</package>`;
  
  folder.file('content.opf', opf);

  // toc.ncx
  const ncx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:uuid:12345"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${escapeXml(book.title)}</text></docTitle>
  <navMap>
    ${navMap}
  </navMap>
</ncx>`;

  folder.file('toc.ncx', ncx);

  return zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
};