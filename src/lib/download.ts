// Save an image to the user's computer instead of opening it in a new tab.
//
// Browsers ignore the <a download> attribute for images on another domain,
// so a plain link just displays the picture and users have to right-click to
// save it. Instead:
//  - Vercel Blob URLs: add ?download=1, which makes Vercel send the file as an
//    attachment, so the browser saves it straight away.
//  - Any other URL: fetch it and save it from memory; if that's blocked, fall
//    back to opening it in a new tab.

function isVercelBlobUrl(url: URL): boolean {
  return url.hostname.endsWith(".blob.vercel-storage.com");
}

function clickLink(href: string, filename?: string, newTab = false) {
  const link = document.createElement("a");
  link.href = href;
  if (filename) link.download = filename;
  if (newTab) {
    link.target = "_blank";
    link.rel = "noreferrer";
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadImage(imageUrl: string, filename: string) {
  let url: URL;
  try {
    url = new URL(imageUrl, window.location.href);
  } catch {
    clickLink(imageUrl, filename, true);
    return;
  }

  if (isVercelBlobUrl(url)) {
    url.searchParams.set("download", "1");
    clickLink(url.toString());
    return;
  }

  try {
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const objectUrl = URL.createObjectURL(await res.blob());
    clickLink(objectUrl, filename);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
  } catch {
    clickLink(url.toString(), filename, true);
  }
}
