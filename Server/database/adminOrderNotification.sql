-- Automatically notify all admins when a new order is placed

CREATE OR REPLACE FUNCTION notify_admin_new_order()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO notifications (
        user_id,
        order_id,
        title,
        message,
        type
    )
    SELECT
        id,
        NEW.id,
        'New Order Received',
        'New order #' || NEW.id ||
        ' placed by ' || NEW.first_name || ' ' || NEW.last_name || '.',
        'new_order'
    FROM users
    WHERE role = 'admin';

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


DROP TRIGGER IF EXISTS trigger_notify_admin_new_order ON orders;

CREATE TRIGGER trigger_notify_admin_new_order
AFTER INSERT ON orders
FOR EACH ROW
EXECUTE FUNCTION notify_admin_new_order();