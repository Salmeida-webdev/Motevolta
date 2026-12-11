ALTER TABLE creatives
  ADD COLUMN image_ratio TEXT NOT NULL DEFAULT '4:3'
  CHECK (image_ratio IN ('4:3', '1:1', '4:5', '9:16'));
