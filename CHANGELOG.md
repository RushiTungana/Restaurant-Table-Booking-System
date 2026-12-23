# Changelog

## FoodSpot refinement release
- Fixed the proxy-sensitive request-origin guard that caused legitimate login and registration posts to fail with `Invalid request origin`.
- Combined login and customer registration into one account page; the navbar now has one Login entry instead of separate Login and Join us links.
- Removed the restaurant search/filter row and the menu search/category controls.
- Added explicit average-cost-for-two prices to restaurant cards and restaurant details.
- Reduced the public menu to 14 curated dishes and mapped each to a verified matching local image.
- Improved the login hero image layout so the image fills the panel without the old small/cropped presentation.
- Added a Contact page for support requests, complaints and customer reviews.
- Added admin order edit/delete, customer delete with related records, review delete and support-ticket management.
- Preserved MongoDB collections and the existing Render deployment configuration.
