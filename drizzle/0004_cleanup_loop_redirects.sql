-- Remove reverse redirect loop pairs between garudatel-ppob and ipay-ppob
DELETE FROM redirects
WHERE source_path IN ('/id/products/garudatel-ppob', '/en/products/garudatel-ppob')
  AND target_path IN ('/id/products/ipay-ppob', '/en/products/ipay-ppob');
