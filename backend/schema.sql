CREATE TABLE IF NOT EXISTS observations (
  source text NOT NULL,
  external_id text NOT NULL,
  place text NOT NULL,
  reading text NOT NULL,
  observed_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  location geometry(Point,4326) NOT NULL,
  PRIMARY KEY (source,external_id)
);
CREATE INDEX IF NOT EXISTS obs_time ON observations (observed_at DESC);
CREATE INDEX IF NOT EXISTS obs_geog ON observations USING gist ((location::geography));

CREATE TABLE IF NOT EXISTS feed_state (
  name text PRIMARY KEY,
  attempt timestamptz NOT NULL,
  success timestamptz,
  amount integer,
  problem text
);
