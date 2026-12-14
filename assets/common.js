// PriceYourMake: shared helpers. No data leaves the browser; there are no
// network calls or cookies in any calculator on this site. The one storage
// use is the Product Pricing page's saved products, kept in the visitor's
// own browser local storage on their device only.
let currencySymbol = '$';
function fmt(n) {
  if (!isFinite(n)) return '-';
  // Round half-up to cents with a tiny epsilon: raw float arithmetic stores
  // e.g. 0.225 as 0.22499999…, which would otherwise display as $0.22.
  const r = Math.round((n + Math.sign(n) * 1e-6) * 100) / 100;
  return currencySymbol + r.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function num(id) {
  const el = document.getElementById(id);
  const v = parseFloat(el && el.value);
  return isNaN(v) ? 0 : v;
}
function setText(id, txt) {
  const el = document.getElementById(id);
  if (el) el.textContent = txt;
}
function setMoney(id, n) { setText(id, fmt(n)); }
// Country-dependent selling-channel presets (ERIC-NOTES notes 2 and 3).
// Fees checked December 2026 against the platforms' published rates:
// eBay AU small-seller and Pro Starter rates and Madeit no-commission from
// MARKET-RESEARCH.md (09/12/2026); Square AU 1.6% in person from Square's
// Australian pricing page; eBay US 13.6% + $0.40 and Amazon Handmade 15%
// from the platforms' published US rates; Folksy 6% + VAT commission plus
// Stripe 1.5% + 20p and the 15p + VAT listing fee from Folksy's fees policy
// (combined here as about 8.7% + 0.38); Not On The High Street 25%
// commission plus VAT as reported from its seller terms.
// Added 15/12/2026 (notes 2 and 3 remainder): Shopify Payments Basic
// (AU 1.7% + $0.30, US 2.9% + $0.30, GB 2% + 25p, from Shopify's pricing
// pages), WooPayments (AU 1.75% + $0.30, US 2.9% + $0.30, from
// WooCommerce's fee schedule), Big Cartel checkout via Stripe (AU 1.65% +
// $0.30, US 2.9% + $0.30, GB 1.5% + 20p; Big Cartel itself charges no
// transaction fee), and Facebook Marketplace: in the US, shipped orders
// with Meta checkout pay 10% with a US$0.80 per item minimum the preset
// does not add; in Australia, Meta checkout with shipping is not
// available, so Marketplace sales there carry no Meta fee and postage
// and payment are arranged with the buyer outside Marketplace (checked
// 15/12/2026 against Meta Help Centre guidance reported for Australia;
// this corrects the AU preset added earlier the same day, Independent
// QA issue #13).
// Monthly plan costs for Shopify, WooCommerce hosting and Big Cartel are
// overhead, not a per-sale fee, and the labels say so. Every rate stays
// editable in the fee fields below the selector.
const PYM_CHANNEL_SETS = {
  AU: [
    ['etsy', 'Etsy: 9.5% + $0.45', 9.5, 0.45],
    ['ebay-au-small', 'eBay AU, small seller (A$25,000 a year or less): no selling fee', 0, 0],
    ['ebay-au-pro', 'eBay AU, Pro Starter: 13.4% + $0.30', 13.4, 0.30],
    ['madeit', 'Madeit: no commission (payment processing is on top; add it in the fee fields if you know yours)', 0, 0],
    ['square-au', 'Square, in person (Australia): 1.6%', 1.6, 0],
    ['shopify-au', 'Shopify, Basic plan with Shopify Payments: 1.7% + $0.30 (the monthly plan cost is overhead, not a per-sale fee)', 1.7, 0.30],
    ['woo-au', 'WooCommerce, with WooPayments: 1.75% + $0.30 (hosting is overhead, not a per-sale fee)', 1.75, 0.30],
    ['bigcartel-au', 'Big Cartel, checkout via Stripe: 1.65% + $0.30 (Big Cartel charges no transaction fee; its plan cost is overhead)', 1.65, 0.30],
    ['facebook-au', 'Facebook Marketplace: no Meta fee (checkout with shipping is not available in Australia; postage and payment are arranged with the buyer outside Marketplace)', 0, 0],
    ['card', 'Market / in person, other card reader: 1.9%', 1.9, 0]
  ],
  US: [
    ['etsy', 'Etsy: 9.5% + $0.45', 9.5, 0.45],
    ['ebay-us', 'eBay (US): 13.6% + $0.40', 13.6, 0.40],
    ['amazon-handmade', 'Amazon Handmade: 15%', 15, 0],
    ['shopify-us', 'Shopify, Basic plan with Shopify Payments: 2.9% + $0.30 (the monthly plan cost is overhead, not a per-sale fee)', 2.9, 0.30],
    ['woo-us', 'WooCommerce, with WooPayments: 2.9% + $0.30 (hosting is overhead, not a per-sale fee)', 2.9, 0.30],
    ['bigcartel-us', 'Big Cartel, checkout via Stripe: 2.9% + $0.30 (Big Cartel charges no transaction fee; its plan cost is overhead)', 2.9, 0.30],
    ['facebook-us', 'Facebook Marketplace, shipped order with Meta checkout: 10% (minimum US$0.80 per item, not included in this preset; local pickup has no Meta fee)', 10, 0],
    ['card', 'Market / in person, card reader: 1.9%', 1.9, 0]
  ],
  GB: [
    ['etsy', 'Etsy: 9.5% + \u00a30.45', 9.5, 0.45],
    ['folksy', 'Folksy: about 8.7% + \u00a30.38 (commission with VAT, card processing and listing fee combined)', 8.7, 0.38],
    ['noths', 'Not On The High Street: about 30% (25% commission plus VAT, as reported)', 30, 0],
    ['shopify-gb', 'Shopify, Basic plan with Shopify Payments: 2% + \u00a30.25 (the monthly plan cost is overhead, not a per-sale fee)', 2, 0.25],
    ['bigcartel-gb', 'Big Cartel, checkout via Stripe: 1.5% + \u00a30.20 (Big Cartel charges no transaction fee; its plan cost is overhead)', 1.5, 0.20],
    ['card', 'Market / in person, card reader: 1.9%', 1.9, 0]
  ]
};
const PYM_COUNTRY_NAMES = { AU: 'Australia', US: 'the United States', GB: 'the United Kingdom' };
function pymDetectedRegion() {
  try {
    const region = ((navigator.language || '').split('-')[1] || '').toUpperCase();
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
    if (region === 'AU' || /^Australia\//.test(tz)) return 'AU';
    if (region === 'GB' || tz === 'Europe/London') return 'GB';
    if (region === 'US' || /^America\/(New_York|Chicago|Denver|Los_Angeles|Anchorage|Phoenix|Detroit|Indiana|Kentucky|North_Dakota|South_Dakota)/.test(tz) || tz === 'Pacific/Honolulu') return 'US';
    const euroRegions = ['AT','BE','DE','ES','FI','FR','GR','IE','IT','NL','PT'];
    if (euroRegions.indexOf(region) >= 0 || /^Europe\/(Berlin|Paris|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Helsinki|Athens|Dublin)$/.test(tz)) return 'EU';
    return region || null;
  } catch (e) { return null; }
}
function initCalculator(recalc) {
  document.querySelectorAll('input, select').forEach(function (el) {
    el.addEventListener('input', recalc);
    el.addEventListener('change', recalc);
  });
  // Country-dependent channel presets: if the page has a channel selector,
  // rebuild its options for the visitor's country and keep Etsy selected, so
  // the pre-filled worked example and its outputs do not change.
  const chan = document.getElementById('channel');
  if (chan) {
    try {
      const set = PYM_CHANNEL_SETS[pymDetectedRegion()];
      if (set) {
        window.PYM_PRESETS = {};
        chan.innerHTML = '';
        const custom = document.createElement('option');
        custom.value = 'custom'; custom.textContent = 'Custom: set fees myself';
        chan.appendChild(custom);
        set.forEach(function (row) {
          const o = document.createElement('option');
          o.value = row[0]; o.textContent = row[1];
          chan.appendChild(o);
          window.PYM_PRESETS[row[0]] = [row[2], row[3]];
        });
        const none = document.createElement('option');
        none.value = 'none'; none.textContent = 'Direct / cash: no fees';
        chan.appendChild(none);
        window.PYM_PRESETS['none'] = [0, 0];
        // Keep the page's own pre-filled fee defaults: select the preset
        // that matches the fee fields already on the page (Etsy on most
        // pages, no fees on cake and recipe), so outputs do not change.
        let sel = 'etsy';
        const fpEl = document.getElementById('feepct');
        const ffEl = document.getElementById('fixedfee');
        if (fpEl && ffEl) {
          const pv = parseFloat(fpEl.value), fv = parseFloat(ffEl.value);
          sel = 'custom';
          set.concat([['none', '', 0, 0]]).forEach(function (row) {
            if (row[2] === pv && row[3] === fv) sel = row[0];
          });
        }
        chan.value = sel;
        const note = document.getElementById('channel-note');
        if (note && PYM_COUNTRY_NAMES[pymDetectedRegion()]) {
          note.textContent = 'Channel list for ' + PYM_COUNTRY_NAMES[pymDetectedRegion()] + ', from your browser settings. Fees checked December 2026; every rate is editable below.';
        }
      }
    } catch (e) { /* the static options in the page remain as the fallback */ }
    // Generic preset application: choosing a channel sets the two fee
    // fields. Pages with their own channel handler (Product Pricing) set
    // the same values, so running both is harmless.
    const feePctEl = document.getElementById('feepct');
    const fixedFeeEl = document.getElementById('fixedfee');
    if (feePctEl && fixedFeeEl) {
      if (!window.PYM_PRESETS) window.PYM_PRESETS = { etsy: [9.5, 0.45], card: [1.9, 0], none: [0, 0] };
      chan.addEventListener('change', function () {
        const p = window.PYM_PRESETS[chan.value];
        if (p) { feePctEl.value = p[0]; fixedFeeEl.value = p[1]; }
        recalc();
      });
    }
  }
  const cur = document.getElementById('currency');
  // Currency labels follow the selected currency: label text captured once
  // with its original symbol, then re-rendered with the current symbol.
  const labelOriginals = [];
  document.querySelectorAll('label').forEach(function (lab) {
    labelOriginals.push([lab, lab.textContent]);
  });
  function updateCurrencyLabels() {
    labelOriginals.forEach(function (pair) {
      pair[0].textContent = pair[1].replace(/[$£€]/g, currencySymbol);
    });
  }
  if (cur) {
    // Location-aware default (ERIC-NOTES note 2): pick the currency symbol
    // for the visitor's region from their browser locale and time zone,
    // unless they change it themselves. Amounts are unaffected; only the
    // symbol and labels follow the region. No data leaves the browser.
    try {
      const region = ((navigator.language || '').split('-')[1] || '').toUpperCase();
      const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
      const euroRegions = ['AT','BE','DE','ES','FI','FR','GR','IE','IT','NL','PT'];
      let detected = null;
      if (region === 'GB' || tz === 'Europe/London') detected = '£';
      else if (euroRegions.indexOf(region) >= 0 || /^Europe\/(Berlin|Paris|Madrid|Rome|Amsterdam|Brussels|Vienna|Lisbon|Helsinki|Athens|Dublin)$/.test(tz)) detected = '€';
      if (detected) {
        for (let i = 0; i < cur.options.length; i++) {
          if (cur.options[i].value === detected) { cur.selectedIndex = i; cur.value = detected; break; }
        }
      }
    } catch (e) { /* detection is a default only; the selector still works */ }
    currencySymbol = cur.value;
    cur.addEventListener('change', function () { currencySymbol = cur.value; updateCurrencyLabels(); recalc(); });
  }
  updateCurrencyLabels();
  recalc();
}
