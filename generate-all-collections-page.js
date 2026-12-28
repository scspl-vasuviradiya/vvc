const fs = require('fs');

const SITE_URL = 'https://vivahvilla.in';
const COLLECTIONS_URL = `${SITE_URL}/all-collections.html`;
const PRODUCTS_LAST_MODIFIED = new Date(
  fs.statSync('collections.json').mtimeMs
).toISOString().slice(0, 10);
const LAST_MODIFIED = new Date(Math.max(
  fs.statSync('collections.json').mtimeMs,
  fs.statSync('index.html').mtimeMs,
  fs.statSync(__filename).mtimeMs
)).toISOString().slice(0, 10);
const collections = JSON.parse(fs.readFileSync('collections.json', 'utf8'))
  .filter((item) => item.active !== false);

function esc(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isVisibleValue(value) {
  const normalized = String(value || '').trim();
  if (!normalized) return false;
  const numericValue = normalized.replace(/[^\d.]/g, '');
  return numericValue === '' || Number(numericValue) !== 0;
}

function moneyNumber(value) {
  const match = String(value || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  return match ? match[0] : '';
}

function cleanText(value) {
  return String(value || '').replace(/â‚¹/g, 'Rs.');
}

function normalizeText(value) {
  return String(value || '')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function shortSentence(value, maxLength = 140) {
  const text = normalizeText(value);
  if (!text) return '';
  if (text.length <= maxLength) return text;
  const clipped = text.slice(0, maxLength - 3);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${clipped.slice(0, lastSpace > 40 ? lastSpace : maxLength - 3).replace(/[,:;\s-]+$/, '')}...`;
}

function absoluteUrl(path) {
  const normalized = String(path || 'img/logo/logo.png').replace(/^\/+/, '');
  return `${SITE_URL}/${normalized}`;
}

function slugify(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'vivah-villa-outfit';
}

function uniqueSlug(item, usedSlugs) {
  const base = slugify(item.title || item.img || 'vivah-villa-outfit');
  let slug = base;
  let count = 2;
  while (usedSlugs.has(slug)) {
    slug = `${base}-${count}`;
    count += 1;
  }
  usedSlugs.add(slug);
  return slug;
}

const usedSlugs = new Set();
collections.forEach((item) => {
  item.slug = uniqueSlug(item, usedSlugs);
});

const CATEGORY_PAGES = [
  {
    slug: 'sherwani',
    name: 'Sherwani',
    title: 'Sherwani on Rent in Rajkot | Vivah Villa',
    heading: 'Sherwani on Rent in Rajkot',
    description: 'Explore premium wedding sherwanis for rent in Rajkot, with royal embroidery, groom-ready styling, multiple sizes and advance booking at Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('sherwani')
  },
  {
    slug: 'indowestern',
    name: 'Indo-Western',
    title: 'Indo-Western on Rent in Rajkot | Vivah Villa',
    heading: 'Indo-Western Outfits on Rent in Rajkot',
    description: 'Browse premium Indo-Western outfits for rent in Rajkot for weddings and receptions, with sizes and booking details from Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('indowestern')
  },
  {
    slug: 'jodhpuri',
    name: 'Jodhpuri',
    title: 'Jodhpuri Suit on Rent in Rajkot | Vivah Villa',
    heading: 'Jodhpuri Suits on Rent in Rajkot',
    description: 'Discover designer Jodhpuri suits on rent in Rajkot for weddings and receptions. View styles, rental prices, sizes and booking details at Vivah Villa Collection.',
    matches: (item) => {
      const tags = item.tags || [];
      return tags.includes('jodhpuri') || tags.includes('open Jodhpuris');
    }
  },
  {
    slug: 'lehenga',
    name: 'Lehenga',
    title: 'Lehenga on Rent in Rajkot | Vivah Villa',
    heading: 'Designer Lehengas on Rent in Rajkot',
    description: 'Explore designer bridal and wedding lehengas for rent in Rajkot. Compare colours, styles and rental prices, then book your trial with Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('lehenga')
  },
  {
    slug: 'koti-kurta',
    name: 'Koti Kurta',
    title: 'Koti Kurta on Rent in Rajkot | Vivah Villa',
    heading: 'Koti Kurta Sets on Rent in Rajkot',
    description: 'Browse designer Koti Kurta sets on rent in Rajkot for weddings and festive events, with sizes, prices and booking details from Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('koti kurta')
  },
  {
    slug: 'choli',
    name: 'Choli',
    title: 'Designer Choli on Rent in Rajkot | Vivah Villa',
    heading: 'Designer Cholis on Rent in Rajkot',
    description: 'Explore designer cholis for rent in Rajkot for weddings, garba and festive occasions. View styles, rental prices and booking details at Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('choli')
  },
  {
    slug: 'suit',
    name: 'Suit',
    title: 'Men’s Suit on Rent in Rajkot | Vivah Villa',
    heading: 'Men’s Suits on Rent in Rajkot',
    description: 'Browse stylish men’s suits for rent in Rajkot for weddings, receptions and formal events. View prices, sizes and booking details at Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('suit')
  },
  {
    slug: 'men',
    name: 'Men',
    title: 'Men’s Wedding Wear on Rent in Rajkot | Vivah Villa',
    heading: 'Men’s Wedding Wear on Rent in Rajkot',
    description: 'Explore sherwanis, Indo-Western outfits, Jodhpuri suits and Koti Kurta sets for men on rent in Rajkot at Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('men')
  },
  {
    slug: 'women',
    name: 'Women',
    title: 'Women’s Wedding Wear on Rent in Rajkot | Vivah Villa',
    heading: 'Women’s Wedding Wear on Rent in Rajkot',
    description: 'Browse designer lehengas and cholis for women on rent in Rajkot for weddings and festive occasions at Vivah Villa Collection.',
    matches: (item) => (item.tags || []).includes('women')
  }
];

const CATEGORY_SEARCH_TERMS = {
  sherwani: ['groom sherwani on rent in Rajkot', 'wedding sherwani rental', 'designer sherwani for rent'],
  indowestern: ['Indo Western on rent in Rajkot', 'Indo Western dress for men on rent', 'groom Indo Western rental'],
  jodhpuri: ['Jodhpuri suit on rent in Rajkot', 'Jodhpuri dress rental', 'wedding Jodhpuri for men'],
  lehenga: ['lehenga on rent in Rajkot', 'bridal lehenga rental', 'designer wedding lehenga on rent'],
  'koti-kurta': ['Koti Kurta on rent in Rajkot', 'Koti Kurta rental for men', 'wedding Koti Kurta set'],
  choli: ['choli on rent in Rajkot', 'designer choli rental', 'wedding and garba choli on rent'],
  suit: ['men suit on rent in Rajkot', 'wedding suit rental', 'reception suit for men'],
  men: ['men wedding dress on rent in Rajkot', 'groom wear rental', 'men ethnic wear on rent'],
  women: ['women wedding dress on rent in Rajkot', 'bridal wear rental', 'women ethnic wear on rent']
};

function categoryPagePath(config) {
  return `collections/${config.slug}.html`;
}

function categoryPageUrl(config) {
  return `${SITE_URL}/${categoryPagePath(config)}`;
}

function productCategoryPage(item) {
  return CATEGORY_PAGES.find((config) => config.matches(item)) || null;
}

function productPath(item) {
  return `products/${item.slug}.html`;
}

function productUrl(item) {
  return `${SITE_URL}/${productPath(item)}`;
}

function shouldReplaceAltText(value) {
  const text = normalizeText(value);
  if (!text) return true;
  const commaCount = (text.match(/,/g) || []).length;
  const words = text.split(/\s+/).filter(Boolean).length;
  return commaCount >= 4 || (words >= 14 && !/[.!?]/.test(text));
}

function imageAlt(item) {
  const suppliedAlt = normalizeText(item.alt);
  const title = normalizeText(item.title || 'Vivah Villa collection outfit');
  const rentalContext = `${category(item)} on rent in Rajkot`;
  const description = shortSentence(
    !shouldReplaceAltText(suppliedAlt) ? suppliedAlt : item.desc,
    90
  );
  return description
    ? `${title} – ${rentalContext}. ${description}`
    : `${title} – ${rentalContext} at Vivah Villa Collection.`;
}

function category(item) {
  const tags = item.tags || [];
  if (tags.includes('sherwani')) return "Men's Sherwani";
  if (tags.includes('jodhpuri') || tags.includes('open Jodhpuris')) return "Men's Jodhpuri";
  if (tags.includes('indowestern')) return "Men's Indo-Western";
  if (tags.includes('koti kurta')) return "Men's Koti Kurta";
  if (tags.includes('suit')) return "Men's Suit";
  if (tags.includes('lehenga')) return "Women's Lehenga";
  if (tags.includes('choli')) return "Women's Choli";
  if (tags.includes('women')) return "Women's Traditional Wear";
  return 'Wedding Attire Rental';
}

function productTitle(item) {
  return `${normalizeText(item.title || 'Wedding Outfit')} Rental | Vivah Villa Rajkot`;
}

function productMetaDescription(item) {
  const title = normalizeText(item.title || 'premium wedding outfit');
  const cat = category(item).replace(/^Men's |^Women's /, '').toLowerCase();
  const price = moneyNumber(item.price);
  const priceText = price ? ` from Rs. ${Number(price).toLocaleString('en-IN')}` : '';
  return shortSentence(`${title}, a premium ${cat}, is available for rent at Vivah Villa Collection in Rajkot${priceText}. View photos, sizes and booking details.`, 155);
}

function card(item, index) {
  const tags = (item.tags || []).join('|');
  const img = item.img || 'img/logo/logo.png';
  const title = item.title || 'Vivah Villa Collection Outfit';
  const desc = item.desc || 'Premium wedding attire available for rent at Vivah Villa Collection.';
  const alt = imageAlt(item);
  const price = cleanText(item.price || 'Price on request');
  const whatsappMessage = `Hello, I want to rent this outfit.\n\nProduct: ${title}\n${absoluteUrl(img)}`;
  const whatsappUrl = `https://wa.me/919099055844?text=${encodeURIComponent(whatsappMessage)}`;
  const eager = index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  const sizeHtml = isVisibleValue(item.size)
    ? `\n              <p class="collection-meta"><span>Sizes:</span> ${esc(item.size)}</p>`
    : '';
  const sellingPriceHtml = isVisibleValue(item.sellingPrice)
    ? `\n              <p class="collection-meta selling-price"><span>Selling Price:</span> ${esc(cleanText(item.sellingPrice))}</p>`
    : '';
  const reelHtml = item.reelUrl
    ? `\n              <p class="collection-reel"><a href="${esc(item.reelUrl)}" target="_blank" rel="noopener">Watch Reel</a></p>`
    : '';

  return `          <article class="collection-card visible all-collection-card" data-tags="${esc(tags)}">
            <a class="all-collection-image-link" href="/${esc(productPath(item))}" aria-label="View ${esc(title)} details">
              <img src="${esc(img)}" alt="${esc(alt)}" width="320" height="400" ${eager} decoding="async">
            </a>
            <div class="collection-content">
              <h3 class="collection-title"><a href="/${esc(productPath(item))}">${esc(title)}</a></h3>
              <p class="collection-description">${esc(desc)}</p>
              <p class="collection-price"><span>Rent:</span> ${esc(price)}</p>${sizeHtml}${sellingPriceHtml}${reelHtml}
              <p class="collection-whatsapp"><a href="${esc(whatsappUrl)}" target="_blank" rel="noopener" aria-label="Enquire about ${esc(title)} on WhatsApp"><i class="fab fa-whatsapp" aria-hidden="true"></i>WhatsApp Enquiry</a></p>
            </div>
          </article>`;
}

const HOMEPAGE_INITIAL_ITEMS = 6;

function homepageCard(item, index) {
  const title = item.title || 'Vivah Villa Collection Outfit';
  const img = item.img || 'img/logo/logo.png';
  const desc = item.desc || 'Premium wedding attire available for rent at Vivah Villa Collection.';
  const tags = (item.tags || []).join(' ');
  const price = cleanText(item.price || 'Price on request');
  const imageUrl = absoluteUrl(img);
  const whatsappMessage = `Hello, I want to rent this outfit.\n\nProduct: ${title}\n${imageUrl}`;
  const whatsappUrl = `https://wa.me/919099055844?text=${encodeURIComponent(whatsappMessage)}`;
  const sizeHtml = isVisibleValue(item.size)
    ? `<div style="font-weight:600; color:#333; font-size:14px; margin-top:4px;"><span style="color:#666; font-weight:600;">Sizes:</span> ${esc(item.size)}</div>`
    : '';
  const sellingPriceHtml = isVisibleValue(item.sellingPrice)
    ? `<div class="selling-price" style="font-weight:bold; color:#047857; font-size:16px; margin-top:4px;"><span style="color:#666; font-weight:600;">Selling Price:</span> ${esc(cleanText(item.sellingPrice))}</div>`
    : '';
  const reelHtml = item.reelUrl
    ? `<div style="margin-top:8px;"><a href="${esc(item.reelUrl)}" target="_blank" rel="noopener" aria-label="Watch Reel" style="color:#E1306C; text-decoration:none; font-weight:600;"><i class="fab fa-instagram" aria-hidden="true" style="margin-right:6px;"></i>Watch Reel</a></div>`
    : '';

  return `          <article class="collection-card visible" data-tags="${esc(tags)}" style="display:block !important; background:white; border:1px solid #ccc; border-radius:8px; padding:16px; box-shadow:0 2px 8px rgba(0,0,0,0.1); min-height:200px; width:100%; max-width:320px; transition:all 0.5s ease; opacity:1; transform:translateY(0);">
            <a href="/${esc(productPath(item))}" aria-label="View ${esc(title)} details" style="display:block; color:inherit; text-decoration:none;">
              <div style="margin-bottom:12px;">
                <img src="${esc(img)}" alt="${esc(imageAlt(item))}" width="320" height="400" style="width:100%; height:auto; max-height:300px; object-fit:contain; border-radius:4px; cursor:pointer;" ${index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">
              </div>
              <div style="padding:8px 0;">
                <h3 style="margin:0 0 8px; font-size:18px; color:#333;">${esc(title)}</h3>
                <p style="margin:0 0 8px; color:#666; font-size:14px;">${esc(desc)}</p>
                <div class="rental-price" style="font-weight:bold; color:#8b1538; font-size:16px;"><span style="color:#666; font-weight:600;">Rent:</span> ${esc(price)}</div>
                ${sizeHtml}
                ${sellingPriceHtml}
                <div style="margin-top:10px; color:#8b1538; font-weight:700;">View Product Details <i class="fas fa-arrow-right" aria-hidden="true" style="margin-left:4px;"></i></div>
              </div>
            </a>
            <div style="padding:0 0 8px;">
              ${reelHtml}
              <div style="margin-top:8px;"><a href="${esc(whatsappUrl)}" target="_blank" rel="noopener" aria-label="Enquire about ${esc(title)} on WhatsApp" style="color:#25D366; text-decoration:none; font-weight:600;"><i class="fab fa-whatsapp" aria-hidden="true" style="margin-right:6px;"></i>WhatsApp Enquiry</a></div>
            </div>
          </article>`;
}

function updateHomepagePreRenderedCards() {
  const homepagePath = 'index.html';
  const startMarker = '<!-- PRE-RENDERED_COLLECTIONS_START -->';
  const endMarker = '<!-- PRE-RENDERED_COLLECTIONS_END -->';
  const homepage = fs.readFileSync(homepagePath, 'utf8');
  const start = homepage.indexOf(startMarker);
  const end = homepage.indexOf(endMarker);

  if (start === -1 || end === -1 || end < start) {
    throw new Error('Homepage pre-render markers are missing or invalid.');
  }

  const cards = collections.slice(0, HOMEPAGE_INITIAL_ITEMS).map(homepageCard).join('\n');
  const replacement = `${startMarker}\n${cards}\n          ${endMarker}`;
  const updated = homepage.slice(0, start) + replacement + homepage.slice(end + endMarker.length);
  if (updated !== homepage) fs.writeFileSync(homepagePath, updated);
}

const itemList = collections.map((item, index) => {
  const img = item.img || 'img/logo/logo.png';
  const price = moneyNumber(item.price);
  const product = {
    '@type': 'Product',
    '@id': `${productUrl(item)}#product`,
    url: productUrl(item),
    name: item.title || 'Vivah Villa Collection Outfit',
    image: absoluteUrl(img),
    category: category(item)
  };
  if (price) product.offers = {
    '@type': 'Offer',
    priceCurrency: 'INR',
    price,
    availability: 'https://schema.org/InStock',
    url: productUrl(item)
  };

  return {
    '@type': 'ListItem',
    position: index + 1,
    item: product
  };
});

const RELATED_CATEGORY_TAGS = [
  'sherwani',
  'indowestern',
  'jodhpuri',
  'open Jodhpuris',
  'lehenga',
  'choli',
  'suit',
  'blezer',
  'koti kurta'
];

function primaryCategoryTag(item) {
  const tags = item.tags || [];
  return RELATED_CATEGORY_TAGS.find((tag) => tags.includes(tag)) || '';
}

function rentPriceNumber(item) {
  const value = moneyNumber(item.price);
  return value ? Number(value) : null;
}

function relatedItems(currentItem) {
  const currentTags = new Set(currentItem.tags || []);
  const currentCategory = primaryCategoryTag(currentItem);
  const currentPrice = rentPriceNumber(currentItem);

  return collections
    .filter((item) => item !== currentItem)
    .map((item, index) => {
      const itemTags = item.tags || [];
      const sharedTags = itemTags.filter((tag) => currentTags.has(tag));
      const itemCategory = primaryCategoryTag(item);
      const itemPrice = rentPriceNumber(item);
      const categoryRank = currentCategory && itemCategory === currentCategory
        ? 0
        : sharedTags.some((tag) => RELATED_CATEGORY_TAGS.includes(tag))
          ? 1
          : sharedTags.length
            ? 2
            : 3;
      const priceDiff = currentPrice !== null && itemPrice !== null
        ? Math.abs(currentPrice - itemPrice)
        : Number.MAX_SAFE_INTEGER;

      return { item, index, categoryRank, priceDiff, sharedCount: sharedTags.length };
    })
    .sort((a, b) =>
      a.categoryRank - b.categoryRank ||
      a.priceDiff - b.priceDiff ||
      b.sharedCount - a.sharedCount ||
      a.index - b.index
    )
    .slice(0, 4)
    .map((entry) => entry.item);
}

function productPage(item) {
  const title = normalizeText(item.title || 'Vivah Villa Collection Outfit');
  const desc = item.desc || 'Premium wedding attire available for rent at Vivah Villa Collection.';
  const img = item.img || 'img/logo/logo.png';
  const price = cleanText(item.price || 'Price on request');
  const sellingPrice = cleanText(item.sellingPrice || '');
  const tags = (item.tags || []).map((tag) => normalizeText(tag)).filter(Boolean);
  const sizeHtml = isVisibleValue(item.size) ? `<p><span>Sizes</span>${esc(item.size)}</p>` : '';
  const sellingPriceHtml = isVisibleValue(sellingPrice) ? `<p class="selling-price"><span>Selling Price</span>${esc(sellingPrice)}</p>` : '';
  const reelHtml = item.reelUrl ? `<a class="btn btn-outline" href="${esc(item.reelUrl)}" target="_blank" rel="noopener"><i class="fab fa-instagram"></i><span>Watch Reel</span></a>` : '';
  const related = relatedItems(item);
  const canonicalUrl = productUrl(item);
  const productId = `${canonicalUrl}#product`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;
  const categoryPage = productCategoryPage(item);
  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_URL}/`
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'All Collections',
      item: COLLECTIONS_URL
    }
  ];
  if (categoryPage) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: categoryPage.name,
      item: categoryPageUrl(categoryPage)
    });
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: categoryPage ? 4 : 3,
    name: title,
    item: canonicalUrl
  });
  const categoryBreadcrumbHtml = categoryPage
    ? `\n          <span>/</span>\n          <a href="/${categoryPagePath(categoryPage)}">${esc(categoryPage.name)}</a>`
    : '';
  const audienceGender = tags.includes('women') ? 'Female' : tags.includes('men') ? 'Male' : undefined;
  const numericPrice = moneyNumber(price);
  const productData = {
    '@type': 'Product',
    '@id': productId,
    url: canonicalUrl,
    name: title,
    description: desc,
    image: {
      '@type': 'ImageObject',
      url: absoluteUrl(img),
      contentUrl: absoluteUrl(img),
      caption: imageAlt(item),
      representativeOfPage: true
    },
    sku: `VVC-${item.slug.toUpperCase()}`,
    category: category(item),
    brand: {
      '@type': 'Brand',
      name: 'Vivah Villa Collection'
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'INR',
      price: numericPrice,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'ClothingStore',
        '@id': `${SITE_URL}/#store`,
        name: 'Vivah Villa Collection',
        url: `${SITE_URL}/`,
        telephone: '+919099055844',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Near Ayodhya Chowk, 150 Feet Ring Road',
          addressLocality: 'Rajkot',
          addressRegion: 'Gujarat',
          postalCode: '360006',
          addressCountry: 'IN'
        }
      }
    }
  };
  if (audienceGender) {
    productData.audience = {
      '@type': 'PeopleAudience',
      suggestedGender: audienceGender
    };
  }
  if (isVisibleValue(item.size)) productData.size = normalizeText(item.size);
  const productSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      productData,
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: breadcrumbItems
      },
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: productTitle(item),
        description: productMetaDescription(item),
        inLanguage: 'en-IN',
        dateModified: PRODUCTS_LAST_MODIFIED,
        isPartOf: {
          '@id': `${SITE_URL}/#website`
        },
        breadcrumb: {
          '@id': breadcrumbId
        },
        mainEntity: {
          '@id': productId
        }
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(productTitle(item))}</title>
  <meta name="description" content="${esc(productMetaDescription(item))}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="author" content="Vivah Villa Collection">
  <meta name="theme-color" content="#8b1538">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="alternate" hreflang="en-IN" href="${canonicalUrl}">
  <link rel="alternate" hreflang="x-default" href="${canonicalUrl}">
  <meta property="og:title" content="${esc(productTitle(item))}">
  <meta property="og:description" content="${esc(productMetaDescription(item))}">
  <meta property="og:type" content="product">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:site_name" content="Vivah Villa Collection">
  <meta property="og:locale" content="en_IN">
  <meta property="og:image" content="${absoluteUrl(img)}">
  <meta property="og:image:secure_url" content="${absoluteUrl(img)}">
  <meta property="og:image:alt" content="${esc(imageAlt(item))}">
  <meta property="product:price:amount" content="${numericPrice}">
  <meta property="product:price:currency" content="INR">
  <meta property="product:brand" content="Vivah Villa Collection">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(productTitle(item))}">
  <meta name="twitter:description" content="${esc(productMetaDescription(item))}">
  <meta name="twitter:image" content="${absoluteUrl(img)}">
  <meta name="twitter:image:alt" content="${esc(imageAlt(item))}">
  <link rel="icon" href="../img/logo/logo.png" type="image/png">
  <link rel="apple-touch-icon" href="../img/logo/logo.png">
  <link rel="stylesheet" href="../css2.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw=="
    crossorigin="anonymous" referrerpolicy="no-referrer">
  <link rel="stylesheet" href="../styles.css">
  <style>
    body.product-page { background: #f7f2ed; color: #24151a; }
    .product-page main { padding-top: 108px; }
    .product-hero { padding: 28px 0 48px; }
    .product-wrap { width: min(1180px, calc(100% - 32px)); margin: 0 auto; }
    .breadcrumb { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 20px; font-size: 14px; color: #6b5a60; }
    .breadcrumb a { color: #8b1538; text-decoration: none; font-weight: 700; }
    .product-layout { display: grid; grid-template-columns: minmax(280px, 520px) 1fr; gap: 40px; align-items: start; }
    .product-media img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; object-position: top; border-radius: 8px; box-shadow: 0 16px 40px rgba(36, 21, 26, 0.16); background: #fff; }
    .product-copy { padding-top: 10px; }
    .product-kicker { color: #8b1538; font-weight: 800; text-transform: uppercase; letter-spacing: 0; font-size: 13px; margin-bottom: 10px; }
    .product-copy h1 { margin: 0 0 16px; font-family: "Playfair Display", serif; font-size: clamp(34px, 5vw, 58px); line-height: 1.05; color: #24151a; }
    .product-desc { font-size: 18px; line-height: 1.7; color: #4d3d43; margin: 0 0 22px; }
    .product-tags { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 24px; }
    .product-tags span { background: #fff; border: 1px solid #eadde2; border-radius: 999px; padding: 8px 12px; color: #5c4950; font-weight: 700; font-size: 13px; }
    .product-facts { display: grid; gap: 10px; margin: 0 0 26px; }
    .product-facts p { margin: 0; padding: 14px 16px; background: #fff; border: 1px solid #eadde2; border-radius: 8px; font-weight: 800; color: #24151a; }
    .product-facts span { display: block; margin-bottom: 4px; color: #77636b; font-size: 13px; font-weight: 700; }
    .product-actions { display: flex; flex-wrap: wrap; gap: 12px; }
    .related-section { padding: 32px 0 64px; background: #fff; }
    .related-section h2 { margin: 0 0 18px; font-family: "Playfair Display", serif; font-size: 30px; color: #24151a; }
    .related-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
    .related-card { display: block; text-decoration: none; color: inherit; border: 1px solid #eadde2; border-radius: 8px; overflow: hidden; background: #fff; }
    .related-card img { width: 100%; aspect-ratio: 4 / 5; object-fit: cover; object-position: top; display: block; }
    .related-card span { display: block; padding: 12px; font-weight: 800; line-height: 1.35; }
    @media (max-width: 820px) {
      .product-page main { padding-top: 92px; }
      .product-layout { grid-template-columns: 1fr; gap: 24px; }
      .related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  </style>
</head>
<body class="product-page">
  <div class="mobile-menu-overlay" id="mobileMenuOverlay"></div>
  <header class="header" data-anim="fade-down">
    <nav class="navbar" role="navigation" aria-label="Main navigation">
      <div class="navbar-container">
        <a class="navbar-brand" href="/" data-anim="fade-right">
          <img src="../img/logo/logo.png" alt="Vivah Villa Collection" class="brand-logo" width="500" height="177">
          <div class="brand-text">
            <span class="brand-title">Vivah Villa</span>
            <span class="brand-subtitle">Collection</span>
          </div>
        </a>
        <button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
        </button>
        <nav class="navbar-nav desktop-nav" id="navbarNav">
          <a class="nav-link" href="/">Home</a>
          <a class="nav-link" href="/#about">About</a>
          <a class="nav-link" href="/all-collections.html">Collections</a>
          <a class="nav-link" href="/#gallery">Gallery</a>
          <a class="nav-link" href="/#contact">Contact</a>
          <a class="nav-cta" href="https://wa.me/919099055844?text=Hi%20Vivah%20Villa%20Collection%2C%20I%20want%20to%20rent%20${encodeURIComponent(title)}" target="_blank" rel="noopener">
            <i class="fab fa-whatsapp" aria-hidden="true"></i>
            <span>WhatsApp</span>
          </a>
        </nav>
        <nav class="mobile-nav" id="mobileNav">
          <div class="mobile-nav-header">
            <div class="brand-mobile">
              <img src="../img/logo/logo.png" alt="Vivah Villa Collection" width="500" height="177">
              <span>Vivah Villa Collection</span>
            </div>
            <button class="mobile-nav-close" id="mobileNavClose" aria-label="Close menu"><i class="fas fa-times"></i></button>
          </div>
          <div class="mobile-nav-links">
            <a class="mobile-nav-link" href="/">Home</a>
            <a class="mobile-nav-link" href="/#about">About</a>
            <a class="mobile-nav-link" href="/all-collections.html">Collections</a>
            <a class="mobile-nav-link" href="/#gallery">Gallery</a>
            <a class="mobile-nav-link" href="/#contact">Contact</a>
          </div>
        </nav>
      </div>
    </nav>
  </header>
  <main>
    <section class="product-hero">
      <div class="product-wrap">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span>/</span>
          <a href="/all-collections.html">Collections</a>
          ${categoryBreadcrumbHtml}
          <span>/</span>
          <span>${esc(title)}</span>
        </nav>
        <div class="product-layout">
          <div class="product-media">
            <img src="../${esc(img)}" alt="${esc(imageAlt(item))}" width="640" height="800" fetchpriority="high" decoding="async">
          </div>
          <div class="product-copy">
            <p class="product-kicker">${esc(category(item))} Rental in Rajkot</p>
            <h1>${esc(title)}</h1>
            <p class="product-desc">${esc(desc)}</p>
            <div class="product-tags">${tags.map((tag) => `<span>${esc(tag)}</span>`).join('')}</div>
            <div class="product-facts">
              <p class="rental-price"><span>Rent</span>${esc(price)}</p>
              ${sizeHtml}
              ${sellingPriceHtml}
            </div>
            <div class="product-actions">
              <a class="btn btn-primary btn-lg" href="https://wa.me/919099055844?text=Hi%20Vivah%20Villa%20Collection%2C%20I%20want%20to%20rent%20${encodeURIComponent(title)}" target="_blank" rel="noopener"><i class="fab fa-whatsapp"></i><span>Check Availability</span></a>
              <a class="btn btn-outline btn-lg" href="tel:+919099055844"><i class="fas fa-phone"></i><span>Call Now</span></a>
              ${reelHtml}
            </div>
          </div>
        </div>
      </div>
    </section>
    ${related.length ? `<section class="related-section">
      <div class="product-wrap">
        <h2>Similar Rentals</h2>
        <div class="related-grid">
          ${related.map((relatedItem) => `<a class="related-card" href="${esc(relatedItem.slug)}.html"><img src="../${esc(relatedItem.img || 'img/logo/logo.png')}" alt="${esc(imageAlt(relatedItem))}" loading="lazy" decoding="async"><span>${esc(relatedItem.title || 'Vivah Villa Collection Outfit')}</span></a>`).join('\n          ')}
        </div>
      </div>
    </section>` : ''}
  </main>
  <script type="application/ld+json">
${JSON.stringify(productSchema, null, 2)}
  </script>
  <script>
    (function () {
      const body = document.body;
      const mobileMenuBtn = document.getElementById('mobileMenuBtn');
      const mobileNav = document.getElementById('mobileNav');
      const mobileNavClose = document.getElementById('mobileNavClose');
      const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
      function setMenuState(isOpen) {
        if (!mobileNav || !mobileMenuBtn || !mobileMenuOverlay) return;
        mobileNav.classList.toggle('active', isOpen);
        mobileMenuOverlay.classList.toggle('active', isOpen);
        body.classList.toggle('menu-open', isOpen);
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      }
      if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => setMenuState(mobileNav ? !mobileNav.classList.contains('active') : false));
      if (mobileNavClose) mobileNavClose.addEventListener('click', () => setMenuState(false));
      if (mobileMenuOverlay) mobileMenuOverlay.addEventListener('click', () => setMenuState(false));
      document.querySelectorAll('.mobile-nav-link').forEach((link) => link.addEventListener('click', () => setMenuState(false)));
    })();
  </script>
</body>
</html>
`;
}

const page = `<!DOCTYPE html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Wedding Dress Rentals in Rajkot | All Collections</title>
  <meta name="description" content="Browse 115 wedding outfits for rent in Rajkot, including sherwanis, Indo-Western outfits, Jodhpuri suits, lehengas, cholis and formal suits.">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="author" content="Vivah Villa Collection">
  <meta name="theme-color" content="#8b1538">
  <link rel="canonical" href="${COLLECTIONS_URL}">
  <link rel="alternate" hreflang="en-IN" href="${COLLECTIONS_URL}">
  <link rel="alternate" hreflang="x-default" href="${COLLECTIONS_URL}">
  <meta property="og:title" content="Wedding Dress Rentals in Rajkot | Vivah Villa">
  <meta property="og:description" content="Browse our complete collection of sherwanis, Indo-Western outfits, Jodhpuri suits, lehengas, cholis and formal suits for rent in Rajkot.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${COLLECTIONS_URL}">
  <meta property="og:site_name" content="Vivah Villa Collection">
  <meta property="og:locale" content="en_IN">
  <meta property="og:image" content="${absoluteUrl(collections[0]?.img || 'img/logo/logo.png')}">
  <meta property="og:image:secure_url" content="${absoluteUrl(collections[0]?.img || 'img/logo/logo.png')}">
  <meta property="og:image:alt" content="${esc(imageAlt(collections[0] || {}))}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Wedding Dress Rentals in Rajkot | Vivah Villa">
  <meta name="twitter:description" content="Browse 115 premium wedding outfits for rent at Vivah Villa Collection in Rajkot.">
  <meta name="twitter:image" content="${absoluteUrl(collections[0]?.img || 'img/logo/logo.png')}">
  <meta name="twitter:image:alt" content="${esc(imageAlt(collections[0] || {}))}">
  <link rel="icon" href="img/logo/logo.png" type="image/png">
  <link rel="apple-touch-icon" href="img/logo/logo.png">
  <link rel="stylesheet" href="css2.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
    integrity="sha512-iecdLmaskl7CVkqkXNQ/ZH/XLlvWZOJyj7Yy7tcenmpD1ypASozpmT/E0iPtmFIB46ZmdtAc9eNBvH0H/ZpiBw=="
    crossorigin="anonymous" referrerpolicy="no-referrer">
  <link rel="stylesheet" href="styles.css">
  <style>
    .all-collections-page {
      background: var(--bg-gradient);
      min-height: 100vh;
      overflow-x: hidden;
    }

    .all-collections-page main {
      padding-top: 80px;
    }

    .all-collections-page .all-collections-panel {
      padding: var(--space-20) 0 var(--space-5);
      background: var(--bg-gradient);
      min-height: auto;
      overflow: visible;
    }

    .all-collections-page .navbar-brand {
      text-decoration: none;
    }

    .all-collections-page .fullscreen-panel-content {
      flex: initial;
      min-height: auto;
      padding: 0;
      overflow: visible;
      background: transparent;
    }

    .all-collections-page .fullscreen-filter-tabs {
      background: transparent;
      box-shadow: none;
      border-radius: 0;
      gap: var(--space-2);
      margin-bottom: var(--space-12);
      padding: 0;
      border-bottom: 0;
    }

    .all-collections-page .fullscreen-filter-tab {
      background: var(--white);
      padding: var(--space-3) var(--space-4);
    }

    .all-collections-page .fullscreen-filter-tab:hover,
    .all-collections-page .fullscreen-filter-tab.active {
      background: var(--primary-color);
    }

    .all-collections-page .fullscreen-collections-grid {
      display: grid !important;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      padding: 20px;
      justify-items: center;
      min-height: 100px;
      margin: 0 auto;
    }

    .all-collection-card {
      display: block !important;
      background: white;
      border: 1px solid #ccc;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      min-height: 200px;
      width: 100%;
      max-width: 320px;
      transition: opacity 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
    }

    .all-collection-card[hidden] {
      display: none !important;
    }

    .all-collection-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .all-collection-image-link {
      display: block;
      margin-bottom: 12px;
      text-decoration: none;
    }

    .all-collection-image-link img {
      width: 100%;
      aspect-ratio: 4 / 5;
      height: auto;
      max-height: 300px;
      object-fit: contain;
      object-position: top;
      border-radius: 4px;
      display: block;
    }

    .all-collection-card .collection-content {
      padding: 8px 0;
    }

    .all-collection-card .collection-title {
      margin: 0 0 8px 0;
      font-size: 18px;
      line-height: 1.3;
      color: #333;
      font-weight: 600;
    }

    .all-collection-card .collection-description {
      margin: 0 0 8px 0;
      color: #666;
      font-size: 14px;
      line-height: 1.45;
    }

    .all-collection-card .collection-price,
    .all-collection-card .collection-meta,
    .all-collection-card .collection-reel {
      margin: 4px 0 0;
      font-size: 14px;
      color: #333;
      font-weight: 600;
    }

    .all-collection-card .collection-price {
      color: #8b1538;
      font-size: 16px;
      font-weight: 700;
    }

    .all-collection-card span {
      color: #666;
      font-weight: 600;
    }

    .category-seo {
      display: grid;
      grid-template-columns: minmax(0, 1.25fr) minmax(280px, .75fr);
      gap: 32px;
      margin: 56px 20px 28px;
      padding: clamp(24px, 4vw, 48px);
      background: #fff;
      border: 1px solid #eadde2;
      border-radius: 16px;
      box-shadow: 0 12px 36px rgba(36, 21, 26, .08);
    }

    .category-seo h2 { color: #24151a; margin: 10px 0 16px; }
    .category-seo p { color: #5c4950; line-height: 1.75; }
    .category-related { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 22px; }
    .category-related span { font-weight: 800; color: #24151a; }
    .category-related a { color: #8b1538; background: #f9f0f3; padding: 8px 12px; border-radius: 999px; font-weight: 700; text-decoration: none; }
    .category-faq details { border-top: 1px solid #eadde2; padding: 14px 0; }
    .category-faq summary { color: #24151a; cursor: pointer; font-weight: 800; line-height: 1.45; }
    .category-faq details p { margin: 10px 0 0; font-size: 15px; }

    @media (max-width: 760px) {
      .category-seo { grid-template-columns: 1fr; margin: 36px 0 20px; }
    }

    .all-collection-card .selling-price {
      color: #047857;
    }

    .collection-reel a {
      color: #E1306C;
      text-decoration: none;
      font-weight: 600;
    }

    .collection-whatsapp {
      margin: 12px 0 0;
    }

    .collection-whatsapp a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      min-height: 40px;
      padding: 9px 14px;
      border-radius: 6px;
      background: #25D366;
      color: #fff;
      text-decoration: none;
      font-size: 14px;
      font-weight: 700;
      transition: background-color 0.2s ease, transform 0.2s ease;
    }

    .collection-whatsapp a:hover,
    .collection-whatsapp a:focus-visible {
      background: #1daa50;
      transform: translateY(-1px);
    }

    .all-collections-empty {
      text-align: center;
      grid-column: 1 / -1;
      padding: var(--space-12);
      color: var(--gray-500);
      font-size: var(--font-size-lg);
    }

    .all-collections-page .footer-links li {
      margin-bottom: 0.75rem;
    }

    @media (max-width: 768px) {
      .all-collections-page main {
        padding-top: 92px;
      }

      .all-collections-page .fullscreen-collections-grid {
        grid-template-columns: 1fr;
        gap: var(--space-8);
        padding: 20px;
      }

      .all-collection-card {
        max-width: 100%;
      }
    }
  </style>
</head>
<body class="all-collections-page">
  <div class="mobile-menu-overlay" id="mobileMenuOverlay"></div>

  <header class="header" data-anim="fade-down">
    <nav class="navbar" role="navigation" aria-label="Main navigation">
      <div class="navbar-container">
        <a class="navbar-brand" href="/" data-anim="fade-right">
          <img src="img/logo/logo.png" alt="Vivah Villa Collection" class="brand-logo" width="500" height="177">
          <div class="brand-text">
            <span class="brand-title">Vivah Villa</span>
            <span class="brand-subtitle">Collection</span>
          </div>
        </a>

        <button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Toggle menu" aria-expanded="false">
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
          <span class="hamburger-line"></span>
        </button>

        <nav class="navbar-nav desktop-nav" id="navbarNav">
          <a class="nav-link" href="/">Home</a>
          <a class="nav-link" href="/#about">About</a>
          <a class="nav-link" href="/all-collections.html">Collections</a>
          <a class="nav-link" href="/#gallery">Gallery</a>
          <a class="nav-link" href="/#contact">Contact</a>
          <a class="nav-cta" href="https://wa.me/919099055844?text=Hi%20Vivah%20Villa%20Collection%2C%20I%20want%20to%20rent%20an%20outfit" target="_blank" rel="noopener">
            <i class="fab fa-whatsapp" aria-hidden="true"></i>
            <span>WhatsApp</span>
          </a>
        </nav>

        <nav class="mobile-nav" id="mobileNav">
          <div class="mobile-nav-header">
            <div class="brand-mobile">
              <img src="img/logo/logo.png" alt="Vivah Villa Collection" width="500" height="177">
              <span>Vivah Villa Collection</span>
            </div>
            <button class="mobile-nav-close" id="mobileNavClose" aria-label="Close menu">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="mobile-nav-links">
            <a class="mobile-nav-link" href="/">Home</a>
            <a class="mobile-nav-link" href="/#about">About</a>
            <a class="mobile-nav-link" href="/all-collections.html">Collections</a>
            <a class="mobile-nav-link" href="/#gallery">Gallery</a>
            <a class="mobile-nav-link" href="/#contact">Contact</a>
            <div class="mobile-nav-cta">
              <a class="btn-whatsapp" href="https://wa.me/919099055844?text=Hi%20Vivah%20Villa%20Collection%2C%20I%20want%20to%20rent%20an%20outfit" target="_blank" rel="noopener">
                <i class="fab fa-whatsapp"></i>
                <span>Contact via WhatsApp</span>
              </a>
            </div>
          </div>
        </nav>
      </div>
    </nav>
  </header>

  <main>
    <section id="collections" class="collections-section all-collections-panel" aria-label="All Collections">
      <div class="container">
        <div class="section-header" data-anim="fade-up">
          <span class="section-badge">Our Collections</span>
          <h1 class="section-title">Wedding Dress Rentals in Rajkot</h1>
          <p class="section-description">
            Browse our complete collection of premium wedding outfits. All pieces are available
            for rent and can be pre-booked for your special dates.
          </p>
        </div>
      <div class="fullscreen-panel-content">
        <div class="fullscreen-filter-tabs" id="fullscreenFilterTabs" role="tablist" aria-label="Collection filters">
          <button class="fullscreen-filter-tab active" data-filter="all" type="button" role="tab" aria-selected="true">
            <span>All Collections</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="men" type="button" role="tab" aria-selected="false">
            <i class="fas fa-male"></i>
            <span>Men</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="women" type="button" role="tab" aria-selected="false">
            <i class="fas fa-female"></i>
            <span>Women</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="indowestern" type="button" role="tab" aria-selected="false">
            <span>Indowestern</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="sherwani" type="button" role="tab" aria-selected="false">
            <span>Sherwanis</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="lehenga" type="button" role="tab" aria-selected="false">
            <span>Lehengas</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="jodhpuri" type="button" role="tab" aria-selected="false">
            <span>Jodhpuris</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="open Jodhpuris" type="button" role="tab" aria-selected="false">
            <span>Open Jodhpuris</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="choli" type="button" role="tab" aria-selected="false">
            <span>Cholis</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="suit" type="button" role="tab" aria-selected="false">
            <span>Suit</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="blezer" type="button" role="tab" aria-selected="false">
            <span>Blezer</span>
          </button>
          <button class="fullscreen-filter-tab" data-filter="koti kurta" type="button" role="tab" aria-selected="false">
            <span>Koti Kurta</span>
          </button>
        </div>
        <div class="fullscreen-collections-grid" id="fullscreenCollectionsGrid">
${collections.map(card).join('\n')}
          <p class="all-collections-empty" id="collectionsEmpty" hidden>No collections found.</p>
        </div>
      </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-section footer-brand" data-anim="fade-up">
          <div class="footer-logo">
            <img src="img/logo/logo.png" alt="Vivah Villa Collection" width="500" height="177">
            <div class="footer-brand-text">
              <h3>Vivah Villa Collection</h3>
              <p>Traditional style • Modern convenience</p>
            </div>
          </div>
          <p class="footer-description">
            Your trusted partner for premium wedding attire in Rajkot.
            Making your special occasions truly memorable with our curated collections.
          </p>
        </div>

        <div class="footer-section" data-anim="fade-up">
          <h4>Quick Links</h4>
          <ul class="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/#about">About</a></li>
            <li><a href="/all-collections.html">Collections</a></li>
            <li><a href="/#gallery">Gallery</a></li>
            <li><a href="/#contact">Contact</a></li>
          </ul>
        </div>

        <div class="footer-section" data-anim="fade-up">
          <h4>Services</h4>
          <ul class="footer-links">
            <li>Outfit Rental</li>
            <li>Alterations</li>
            <li>Styling Consultation</li>
            <li>Express Cleaning</li>
            <li>Home Delivery</li>
          </ul>
        </div>

        <div class="footer-section" data-anim="fade-up">
          <h4>Rental Policy</h4>
          <ul class="footer-links">
            <li>Security deposit required</li>
            <li>ID proof at booking</li>
            <li>Damage fees apply</li>
            <li>Late return charges</li>
            <li>Advance booking recommended</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-copyright">
          <p>&copy; <span id="currentYear"></span> Vivah Villa Collection. All rights reserved.</p>
        </div>
        <div class="footer-actions">
          <a href="#top" class="back-to-top" aria-label="Back to top">
            <i class="fas fa-arrow-up"></i>
            <span>Back to top</span>
          </a>
        </div>
      </div>
    </div>
  </footer>

  <script type="application/ld+json">
${JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      '@id': `${COLLECTIONS_URL}#webpage`,
      name: 'Wedding Dress Rentals in Rajkot | All Collections',
      url: COLLECTIONS_URL,
      description: `Browse ${collections.length} premium wedding outfits for rent at Vivah Villa Collection in Rajkot.`,
      inLanguage: 'en-IN',
      dateModified: LAST_MODIFIED,
      isPartOf: {
        '@id': `${SITE_URL}/#website`
      },
      about: {
        '@id': `${SITE_URL}/#store`
      },
      breadcrumb: {
        '@id': `${COLLECTIONS_URL}#breadcrumb`
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: absoluteUrl(collections[0]?.img || 'img/logo/logo.png'),
        caption: imageAlt(collections[0] || {})
      },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: collections.length,
        itemListElement: itemList
      }
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${COLLECTIONS_URL}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'All Collections',
          item: COLLECTIONS_URL
        }
      ]
    }
  ]
}, null, 2)}
  </script>
  <script>
    (function () {
      const body = document.body;
      const mobileMenuBtn = document.getElementById('mobileMenuBtn');
      const mobileNav = document.getElementById('mobileNav');
      const mobileNavClose = document.getElementById('mobileNavClose');
      const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
      const currentYear = document.getElementById('currentYear');
      const tabs = document.querySelectorAll('.fullscreen-filter-tab');
      const cards = document.querySelectorAll('.all-collection-card');
      const empty = document.getElementById('collectionsEmpty');

      function setMenuState(isOpen) {
        if (!mobileNav || !mobileMenuBtn || !mobileMenuOverlay) return;
        mobileNav.classList.toggle('active', isOpen);
        mobileMenuOverlay.classList.toggle('active', isOpen);
        body.classList.toggle('menu-open', isOpen);
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      }

      if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
          const isOpen = mobileNav ? !mobileNav.classList.contains('active') : false;
          setMenuState(isOpen);
        });
      }

      if (mobileNavClose) {
        mobileNavClose.addEventListener('click', () => setMenuState(false));
      }

      if (mobileMenuOverlay) {
        mobileMenuOverlay.addEventListener('click', () => setMenuState(false));
      }

      document.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.addEventListener('click', () => setMenuState(false));
      });

      if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
      }

      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const filter = tab.dataset.filter || 'all';
          let visibleCount = 0;

          tabs.forEach((item) => {
            const isActive = item === tab;
            item.classList.toggle('active', isActive);
            item.setAttribute('aria-selected', String(isActive));
          });

          cards.forEach((card) => {
            const tags = (card.dataset.tags || '').split('|');
            const shouldShow = filter === 'all' || tags.includes(filter);
            card.hidden = !shouldShow;
            if (shouldShow) visibleCount += 1;
          });

          if (empty) empty.hidden = visibleCount !== 0;
        });
      });
    })();
  </script>
</body>
</html>
`;

function categoryFaq(config, itemCount) {
  const label = config.name.toLowerCase();
  return [
    {
      question: `Where can I find ${label} on rent in Rajkot?`,
      answer: `Vivah Villa Collection in Rajkot offers ${itemCount} ${config.name} styles for rent. Browse the photos and product details online, then contact the store to confirm size, trial and availability for your event date.`
    },
    {
      question: `How can I book a ${config.name} outfit for rent?`,
      answer: `Choose a design from this collection and send its name or photo on WhatsApp. The Vivah Villa team will help confirm the rental price, available size, trial appointment and booking requirements.`
    },
    {
      question: `Are ${config.name} rental sizes and prices shown online?`,
      answer: `Available sizes and rental prices are shown on individual outfit pages where provided. Final availability can vary by event date, so advance confirmation with the store is recommended.`
    }
  ];
}

function categorySeoContent(config, items) {
  const terms = CATEGORY_SEARCH_TERMS[config.slug] || [`${config.name} on rent in Rajkot`];
  const faq = categoryFaq(config, items.length);
  const otherCategories = CATEGORY_PAGES
    .filter((entry) => entry.slug !== config.slug && !['men', 'women'].includes(entry.slug))
    .slice(0, 5);
  return `
        <section class="category-seo" aria-labelledby="category-guide-title">
          <div class="category-seo-copy">
            <span class="section-badge">Rajkot Rental Guide</span>
            <h2 id="category-guide-title">Find the Right ${esc(config.name)} on Rent in Rajkot</h2>
            <p>${esc(config.description)} Browse ${items.length} real outfit photos, compare designs and open any style to see its rental price, available sizes and booking details.</p>
            <p>Popular searches for this collection include ${terms.map((term) => `<strong>${esc(term)}</strong>`).join(', ')}. For the best selection, shortlist your favourites and book a trial before your wedding, reception, sangeet or festive event.</p>
            <nav class="category-related" aria-label="Explore related rental collections">
              <span>Explore more:</span>
              ${otherCategories.map((entry) => `<a href="/collections/${entry.slug}.html">${esc(entry.name)} on rent in Rajkot</a>`).join('')}
            </nav>
          </div>
          <div class="category-faq">
            <h2>${esc(config.name)} Rental FAQs</h2>
            ${faq.map((item) => `<details><summary>${esc(item.question)}</summary><p>${esc(item.answer)}</p></details>`).join('\n            ')}
          </div>
        </section>`;
}

function categoryLandingPage(config) {
  const items = collections.filter(config.matches);
  const url = categoryPageUrl(config);
  const cardsHtml = items.map(card).join('\n');
  const allCardsHtml = collections.map(card).join('\n');
  const leadItem = items[0] || {};
  const leadImage = absoluteUrl(leadItem.img || 'img/logo/logo.png');
  const listItems = items.map((item, index) => {
    const product = {
      '@type': 'Product',
      '@id': `${productUrl(item)}#product`,
      url: productUrl(item),
      name: item.title || 'Vivah Villa Collection Outfit',
      image: {
        '@type': 'ImageObject',
        url: absoluteUrl(item.img || 'img/logo/logo.png'),
        contentUrl: absoluteUrl(item.img || 'img/logo/logo.png'),
        caption: `${imageAlt(item)} ${config.name} available for rent in Rajkot at Vivah Villa Collection.`
      },
      category: category(item)
    };
    const price = moneyNumber(item.price);
    if (price) {
      product.offers = {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price,
        availability: 'https://schema.org/InStock',
        url: productUrl(item)
      };
    }
    return { '@type': 'ListItem', position: index + 1, item: product };
  });
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        name: config.title,
        url,
        description: config.description,
        inLanguage: 'en-IN',
        dateModified: LAST_MODIFIED,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#store` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: leadImage,
          caption: imageAlt(leadItem)
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: items.length,
          itemListElement: listItems
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'All Collections', item: COLLECTIONS_URL },
          { '@type': 'ListItem', position: 3, name: config.name, item: url }
        ]
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: categoryFaq(config, items.length).map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer }
        }))
      }
    ]
  };

  return page
    .replace('<title>Wedding Dress Rentals in Rajkot | All Collections</title>', `<title>${esc(config.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(config.description)}">`)
    .replace(`<link rel="canonical" href="${COLLECTIONS_URL}">`, `<link rel="canonical" href="${url}">`)
    .replace(`<link rel="alternate" hreflang="en-IN" href="${COLLECTIONS_URL}">`, `<link rel="alternate" hreflang="en-IN" href="${url}">`)
    .replace(`<link rel="alternate" hreflang="x-default" href="${COLLECTIONS_URL}">`, `<link rel="alternate" hreflang="x-default" href="${url}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(config.title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(config.description)}">`)
    .replace(`<meta property="og:url" content="${COLLECTIONS_URL}">`, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${leadImage}">`)
    .replace(/<meta property="og:image:secure_url" content="[^"]*">/, `<meta property="og:image:secure_url" content="${leadImage}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(config.title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(config.description)}">`)
    .replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${leadImage}">`)
    .replace('<h1 class="section-title">Wedding Dress Rentals in Rajkot</h1>', `<h1 class="section-title">${esc(config.heading)}</h1>`)
    .replace(/<p class="section-description">[\s\S]*?<\/p>/, `<p class="section-description">${esc(config.description)}</p>`)
    .replace(allCardsHtml, cardsHtml)
    .replace('          <p class="all-collections-empty" id="collectionsEmpty" hidden>No collections found.</p>\n        </div>\n      </div>', `          <p class="all-collections-empty" id="collectionsEmpty" hidden>No collections found.</p>\n        </div>\n      </div>${categorySeoContent(config, items)}`)
    .replace(/        <div class="fullscreen-filter-tabs"[\s\S]*?        <div class="fullscreen-collections-grid"/, '        <div class="fullscreen-collections-grid"')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n  </script>`)
    .replaceAll('src="img/', 'src="/img/')
    .replace('href="css2.css"', 'href="/css2.css"')
    .replace('href="styles.css"', 'href="/styles.css"');
}

fs.writeFileSync('all-collections.html', page);

fs.mkdirSync('collections', { recursive: true });
CATEGORY_PAGES.forEach((config) => {
  fs.writeFileSync(categoryPagePath(config), categoryLandingPage(config));
});

fs.mkdirSync('products', { recursive: true });
collections.forEach((item) => {
  fs.writeFileSync(productPath(item), productPage(item));
});

const collectionImageSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${CATEGORY_PAGES.map((config) => {
  const items = collections.filter(config.matches);
  return `  <url>
    <loc>${categoryPageUrl(config)}</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
${items.map((item) => `    <image:image>
      <image:loc>${SITE_URL}/${esc(item.img || 'img/logo/logo.png')}</image:loc>
      <image:title>${esc(`${item.title || 'Vivah Villa Collection Outfit'} - ${config.name} on Rent in Rajkot`)}</image:title>
      <image:caption>${esc(`${item.desc || 'Premium wedding attire.'} ${config.name} available for rent at Vivah Villa Collection in Rajkot.`)}</image:caption>
    </image:image>`).join('\n')}
  </url>`;
}).join('\n')}
</urlset>
`;

fs.writeFileSync('sitemap_collections.xml', collectionImageSitemap);

const productSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${collections.map((item) => `  <url>
    <loc>${productUrl(item)}</loc>
    <lastmod>${PRODUCTS_LAST_MODIFIED}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <image:image>
      <image:loc>${absoluteUrl(item.img || 'img/logo/logo.png')}</image:loc>
      <image:title>${esc(`${item.title || 'Vivah Villa Collection Outfit'} - ${category(item)} on Rent in Rajkot`)}</image:title>
      <image:caption>${esc(imageAlt(item))}</image:caption>
    </image:image>
  </url>`).join('\n')}
</urlset>
`;

fs.writeFileSync('sitemap_products.xml', productSitemap);

const pagesSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${SITE_URL}/img/gallery/hero.webp</image:loc>
      <image:title>Wedding Dress Rental in Rajkot - Vivah Villa Collection</image:title>
      <image:caption>Premium wedding attire available for rent at Vivah Villa Collection in Rajkot.</image:caption>
    </image:image>
  </url>
  <url>
    <loc>${COLLECTIONS_URL}</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
    <image:image>
      <image:loc>${absoluteUrl(collections[0]?.img || 'img/logo/logo.png')}</image:loc>
      <image:title>${esc(collections[0]?.title || 'Vivah Villa Collection Wedding Attire')}</image:title>
      <image:caption>${esc(collections[0]?.desc || 'Premium wedding attire available for rent at Vivah Villa Collection.')}</image:caption>
    </image:image>
  </url>
${CATEGORY_PAGES.map((config) => {
  const items = collections.filter(config.matches);
  const leadItem = items[0] || {};
  return `  <url>
    <loc>${categoryPageUrl(config)}</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
    <image:image>
      <image:loc>${absoluteUrl(leadItem.img || 'img/logo/logo.png')}</image:loc>
      <image:title>${esc(config.heading)}</image:title>
      <image:caption>${esc(config.description)}</image:caption>
    </image:image>
  </url>`;
}).join('\n')}
</urlset>
`;

fs.writeFileSync('sitemap_pages.xml', pagesSitemap);

const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap_pages.xml</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap_products.xml</loc>
    <lastmod>${PRODUCTS_LAST_MODIFIED}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap_collections.xml</loc>
    <lastmod>${LAST_MODIFIED}</lastmod>
  </sitemap>
</sitemapindex>
`;

fs.writeFileSync('sitemap.xml', sitemapIndex);
updateHomepagePreRenderedCards();
console.log(`Generated all collection/product pages plus SEO sitemaps for ${collections.length} products.`);
