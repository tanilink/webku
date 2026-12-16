-- Cleanup deleted Markaz Laundry screenshot assets in D1 after GitHub asset updates
UPDATE products
SET cover_media_id = (
  SELECT id FROM media_assets WHERE public_url = '/images/screenshots/markaz/2.png' LIMIT 1
)
WHERE slug = 'markaz-laundry'
  AND cover_media_id IN (
    SELECT id FROM media_assets WHERE public_url = '/images/screenshots/markaz/1.png'
  );
--> statement-breakpoint
DELETE FROM product_media
WHERE media_id IN (
  SELECT id FROM media_assets WHERE public_url IN (
    '/images/screenshots/markaz/1.png',
    '/images/screenshots/markaz/screenshot-7.jpeg',
    '/images/screenshots/markaz/screenshot-8.jpeg',
    '/images/screenshots/markaz/screenshot-9.jpeg'
  )
);
--> statement-breakpoint
DELETE FROM media_assets
WHERE public_url IN (
  '/images/screenshots/markaz/1.png',
  '/images/screenshots/markaz/screenshot-7.jpeg',
  '/images/screenshots/markaz/screenshot-8.jpeg',
  '/images/screenshots/markaz/screenshot-9.jpeg'
)
AND id NOT IN (SELECT cover_media_id FROM products WHERE cover_media_id IS NOT NULL)
AND id NOT IN (SELECT icon_media_id FROM products WHERE icon_media_id IS NOT NULL)
AND id NOT IN (SELECT cover_media_id FROM journal_articles WHERE cover_media_id IS NOT NULL);
