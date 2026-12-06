UPDATE site_settings
SET fields = json_set(fields, '$.phone', '0667775010', '$.phoneSecondary', '0670736284')
WHERE id = 1;
