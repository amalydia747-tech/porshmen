const SITE_ORIGIN = 'https://porshmensperfume.com';
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-porshmens.jpg?v=2`;

function upsertMeta(selector, attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicJsonLd(id, data) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const el = existing || document.createElement('script');
  el.id = id;
  el.type = 'application/ld+json';
  el.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(el);
}

/**
 * Updates page title, description, canonical URL, Open Graph, Twitter Card & optional JSON-LD schema
 */
export function applyPageSeo({
  title,
  description,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  jsonLd = null,
}) {
  if (typeof document === 'undefined') return;
  const canonicalUrl = `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
  const fullImage = String(image || DEFAULT_OG_IMAGE).startsWith('http')
    ? image
    : `${SITE_ORIGIN}${image.startsWith('/') ? image : `/${image}`}`;

  document.title = title;
  upsertCanonical(canonicalUrl);
  upsertMeta('meta[name="description"]', 'name', 'description', description);
  upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', fullImage);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', fullImage);

  setDynamicJsonLd('porshmens-dynamic-jsonld', jsonLd);
}

/**
 * Builds rich schema.org Product + BreadcrumbList JSON-LD for individual product pages (/product/:slug)
 */
export function buildProductJsonLd(product) {
  if (!product) return null;
  const url = `${SITE_ORIGIN}/product/${product.id}`;
  const img = product.images?.flacon || product.image || DEFAULT_OG_IMAGE;
  const fullImg = img.startsWith('http') ? img : `${SITE_ORIGIN}${img}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.name,
        description:
          product.tagline ||
          `Buy original ${product.name} by ${product.house} at Porshmens Perfume Kumasi, Ghana with same-day Kumasi and nationwide delivery.`,
        image: [fullImg],
        sku: product.id,
        category: product.subCategory || product.categoryName || product.category,
        brand: {
          '@type': 'Brand',
          name: product.house || 'Porshmens Perfume',
        },
        offers: {
          '@type': 'Offer',
          url,
          priceCurrency: 'GHS',
          price: Number(product.priceGhs || 0),
          priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@type': 'Organization',
            name: 'Porshmens Perfume',
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: {
              '@type': 'MonetaryAmount',
              value: '0',
              currency: 'GHS',
            },
            shippingDestination: {
              '@type': 'DefinedRegion',
              addressCountry: 'GH',
            },
            deliveryTime: {
              '@type': 'ShippingDeliveryTime',
              handlingTime: {
                '@type': 'QuantitativeValue',
                minValue: 0,
                maxValue: 1,
                unitCode: 'DAY',
              },
              transitTime: {
                '@type': 'QuantitativeValue',
                minValue: 0,
                maxValue: 2,
                unitCode: 'DAY',
              },
            },
          },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'GH',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays: 2,
            returnMethod: 'https://schema.org/ReturnByMail',
            returnFees: 'https://schema.org/FreeReturn',
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Shop All', item: `${SITE_ORIGIN}/shop` },
          { '@type': 'ListItem', position: 3, name: product.name, item: url },
        ],
      },
    ],
  };
}
