-- =====================================================================
-- PORSHMENS PERFUME — Sync Esereso-Atonsu Location, Zero Delivery Fees
-- & Plain-English Storefront Defaults into Live Supabase Database
-- Run once in Porshmens' Supabase SQL Editor
-- =====================================================================

update public.porshmens_settings
set
  store_location = 'Esereso-Atonsu, Kumasi · Ashanti, Ghana',
  announcement_text = 'Nationwide Delivery Across Ghana · Free Birthday Gift Card on All Surprise Boxes',
  delivery_kumasi_ghs = 0,
  delivery_nationwide_ghs = 0,
  delivery_note = 'Shop pickup is FREE. We deliver nationwide across all 16 regions of Ghana — delivery fare is paid directly to the rider or courier on arrival.',
  about_story = 'Founded in Esereso-Atonsu, Kumasi (Ashanti Region, Ghana), Porshmens Perfume was created with one simple promise: making 100% original perfumes, pretty birthday surprise boxes, and gold-tone jewelry easy to shop — whether you are buying one bottle for yourself or stocking your own perfume business. We sell long-lasting original brands including Lattafa, Afnan, Armaf, Rave, and Matelot.',
  trust_pillars = '[
    {"id":"authentic","short":"100% Original","title":"100% Original Sealed Bottles","desc":"Original sealed bottles from Lattafa, Afnan, Armaf & more. Check the seal on delivery."},
    {"id":"delivery","short":"Nationwide","title":"Nationwide Ghana Delivery","desc":"Fast, safely bubble-wrapped rider and courier delivery to every region across Ghana."},
    {"id":"gifting","short":"Gift Wrapping","title":"Pretty Birthday Wrapping","desc":"Every surprise box comes neatly wrapped with ribbon and your own handwritten message card."}
  ]'::jsonb,
  wholesale_tiers = '[
    {"id":"starter","title":"Small Starter Pack","qty":"6 – 11 Bottles","discount":"Wholesale Tier 1","perks":"Mix any Lattafa, Afnan, Armaf or Rave perfumes · Original sealed boxes · Fast nationwide delivery"},
    {"id":"boutique","title":"Shop Pack","qty":"12 – 23 Bottles","discount":"Wholesale Tier 2","perks":"Lower wholesale prices · Includes gift sets & body sprays · Free gift bags when you ask"},
    {"id":"carton","title":"Big Carton / Event Pack","qty":"24+ Bottles","discount":"Best Bulk Rate","perks":"Lowest bulk prices · Great for perfume shops, weddings & events · Fast delivery across Ghana"}
  ]'::jsonb,
  faqs = '[
    {"q":"Are perfumes sold at Porshmens Perfume 100% original?","a":"Yes — 100% original and factory-sealed. We buy directly from trusted suppliers of Lattafa, Afnan, Armaf, and Rave. You can check the sealed box and bottle on delivery or at our Esereso-Atonsu, Kumasi shop."},
    {"q":"Do you deliver nationwide across Ghana?","a":"Yes! We deliver everywhere across all 16 regions of Ghana via trusted dispatch riders and safely bubble-wrapped parcel couriers. Delivery fare is paid directly on arrival, and shop pickup is FREE."},
    {"q":"Can I build a Birthday Surprise Box with perfume and jewelry?","a":"Yes! Use our Birthday Box builder on the homepage to pair any in-stock perfume with a body spray, gold-tone necklace, bracelet, or anklet, plus a free handwritten card inside our gift box."},
    {"q":"Can I order from abroad (UK, USA, Canada, Europe) to surprise someone in Ghana?","a":"Yes! Switch currency to USD or GBP, pay securely online with Visa or Mastercard via Paystack, add a birthday card message, and we deliver straight to your loved one anywhere in Ghana."},
    {"q":"Do you offer wholesale prices for resellers and event favors?","a":"Yes! Our Wholesale section serves perfume sellers, campus vendors, salons, and weddings/events across Ghana starting from 6+ bottles, 12+ bottles, and 24+ cartons."}
  ]'::jsonb,
  updated_at = now()
where id = 1;
