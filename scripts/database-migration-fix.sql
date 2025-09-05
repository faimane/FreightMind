-- Critical Production Database Migration Fix
-- This script addresses the schema mismatch between development and production

-- First, check if marketplace_bookings table exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'marketplace_bookings') THEN
        -- Create the table if it doesn't exist
        CREATE TABLE marketplace_bookings (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            origin VARCHAR(255) NOT NULL,
            destination VARCHAR(255) NOT NULL,
            cargo_type VARCHAR(100),
            cargo_weight DECIMAL(10,2),
            preferred_date TIMESTAMP,
            budget_min DECIMAL(10,2),
            budget_max DECIMAL(10,2),
            special_requirements TEXT,
            status VARCHAR(50) DEFAULT 'active',
            urgency VARCHAR(50) DEFAULT 'standard',
            temperature_controlled BOOLEAN DEFAULT false,
            fragile BOOLEAN DEFAULT false,
            hazmat BOOLEAN DEFAULT false,
            insurance_required BOOLEAN DEFAULT false,
            customs_clearance BOOLEAN DEFAULT false,
            loading_assistance BOOLEAN DEFAULT false,
            unloading_assistance BOOLEAN DEFAULT false,
            real_time_tracking BOOLEAN DEFAULT false,
            express_delivery BOOLEAN DEFAULT false,
            weekend_delivery BOOLEAN DEFAULT false,
            notification_email BOOLEAN DEFAULT false,
            notification_sms BOOLEAN DEFAULT false,
            view_count INTEGER DEFAULT 0,
            interested_carriers INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        );
        
        -- Add indexes for performance
        CREATE INDEX idx_marketplace_bookings_user_id ON marketplace_bookings(user_id);
        CREATE INDEX idx_marketplace_bookings_status ON marketplace_bookings(status);
        CREATE INDEX idx_marketplace_bookings_created_at ON marketplace_bookings(created_at);
        
        RAISE NOTICE 'Created marketplace_bookings table with proper schema';
    ELSE
        RAISE NOTICE 'marketplace_bookings table already exists';
    END IF;
END $$;

-- Add missing columns if they don't exist
DO $$
BEGIN
    -- Check and add destination_location_id if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'marketplace_bookings' 
                   AND column_name = 'destination_location_id') THEN
        ALTER TABLE marketplace_bookings ADD COLUMN destination_location_id VARCHAR(255);
        RAISE NOTICE 'Added destination_location_id column';
    END IF;
    
    -- Check and add origin_location_id if missing  
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'marketplace_bookings' 
                   AND column_name = 'origin_location_id') THEN
        ALTER TABLE marketplace_bookings ADD COLUMN origin_location_id VARCHAR(255);
        RAISE NOTICE 'Added origin_location_id column';
    END IF;
END $$;

-- Verify table structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'marketplace_bookings' 
ORDER BY ordinal_position;

-- Show current data count
SELECT COUNT(*) as current_bookings_count FROM marketplace_bookings;