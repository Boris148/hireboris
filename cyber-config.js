/* The Cyber Monday deal. THE ONE CONFIG: the site, the Stripe script and the outreach kit all read these numbers.
   Keep everything between the two marker lines valid JSON (double quotes, no comments, no trailing commas).
   - CYBER_ON false, the deadline passing, or spotsSold reaching spotsTotal: every page falls back to the normal site.
   - spotsSold: edit by hand after each sale, or run `node cyber/stripe-cyber.mjs --spots` to read the count from Stripe.
   - checkoutUrl: the Stripe Payment Link. Empty = every Claim button opens the booking calendar instead.
   After changing a number, run `python3 cyber/build.py` so the kit and the pages' built-in text match (the pages also update live). */
window.BORIS_CYBER = /*CONFIG*/{
  "CYBER_ON": true,
  "name": "Cyber Monday",
  "deadline": "2026-11-30T23:59:59-06:00",
  "deadlineLabel": "Monday 11:59 PM CT",
  "setup": 497,
  "setupRegular": 2497,
  "monthly": 297,
  "trialDays": 14,
  "minMonths": 3,
  "guaranteeDays": 14,
  "spotsTotal": 20,
  "spotsSold": 0,
  "checkoutUrl": "https://buy.stripe.com/9B6dR934X95f2Ws2m18bS0J",
  "bookingUrl": "https://api.leadconnectorhq.com/widget/booking/ys5VGNHlqc0LOathxxMi",
  "welcomeUrl": "https://hireboris.com/welcome-personal/",
  "siteUrl": "https://hireboris.com/cyber/"
}/*END*/;
