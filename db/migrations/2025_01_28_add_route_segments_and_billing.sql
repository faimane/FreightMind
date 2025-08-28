-- Route segments table for storing detailed route information
CREATE TABLE IF NOT EXISTS route_segments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  start_lat DOUBLE PRECISION NOT NULL,
  start_lng DOUBLE PRECISION NOT NULL,
  end_lat DOUBLE PRECISION NOT NULL,
  end_lng DOUBLE PRECISION NOT NULL,
  distance_m INTEGER NOT NULL,
  duration_s INTEGER NOT NULL,
  traffic_delay_s INTEGER DEFAULT 0,
  elevation_gain_m INTEGER DEFAULT 0,
  elevation_loss_m INTEGER DEFAULT 0,
  weather JSONB, -- {tempK, wind, precip, description}
  polyline TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_route_segments_shipment_seq
ON route_segments(shipment_id, seq);

-- Billing & invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id INTEGER REFERENCES shipments(id) ON DELETE SET NULL,
  paypal_order_id TEXT,
  invoice_number TEXT UNIQUE,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL,
  tax_cents INTEGER DEFAULT 0,
  total_cents INTEGER NOT NULL,
  s3_key TEXT,
  status TEXT NOT NULL DEFAULT 'issued', -- issued, void, refunded
  issued_at TIMESTAMPTZ DEFAULT now(),
  customer_email TEXT,
  customer_name TEXT
);

CREATE INDEX IF NOT EXISTS idx_invoices_order
ON invoices(paypal_order_id);