ALTER TABLE feedback ADD COLUMN IF NOT EXISTS attachment text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar text;

