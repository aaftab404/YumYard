-- Store one default delivery address per customer

CREATE TABLE IF NOT EXISTS user_addresses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    street TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Automatically save or update the customer's address
-- whenever a new order is placed.

CREATE OR REPLACE FUNCTION save_customer_delivery_address()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_addresses (
        user_id,
        first_name,
        last_name,
        email,
        phone,
        street,
        city,
        state,
        zip_code,
        country,
        updated_at
    )
    VALUES (
        NEW.user_id,
        NEW.first_name,
        NEW.last_name,
        NEW.email,
        NEW.phone,
        NEW.street,
        NEW.city,
        NEW.state,
        NEW.zip_code,
        NEW.country,
        CURRENT_TIMESTAMP
    )
    ON CONFLICT (user_id)
    DO UPDATE SET
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        street = EXCLUDED.street,
        city = EXCLUDED.city,
        state = EXCLUDED.state,
        zip_code = EXCLUDED.zip_code,
        country = EXCLUDED.country,
        updated_at = CURRENT_TIMESTAMP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_save_customer_address ON orders;

CREATE TRIGGER trigger_save_customer_address
AFTER INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION save_customer_delivery_address();