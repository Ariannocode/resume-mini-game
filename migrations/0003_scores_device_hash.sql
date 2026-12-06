-- Add device_hash column to scores to prevent multiple names per device
ALTER TABLE scores ADD COLUMN device_hash TEXT;
CREATE INDEX IF NOT EXISTS idx_scores_device ON scores(game_id, device_hash);
