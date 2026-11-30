import { createContext, useState, useEffect } from "react";
import { food_list as localFoodList } from "../assets/assets";
import { getFoods } from "../services/api";
import PropTypes from "prop-types";

export const StoreContext = createContext(null);

// Safely read saved user information
const getSavedUser = () => {
    try {
        return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
        return null;
    }
};

// Read the role from the JWT payload
const getTokenRole = (token) => {
    try {
        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        return payload.role || null;
    } catch {
        return null;
    }
};

const StoreContextProvider = ({ children }) => {
    const [food_list, setFoodList] = useState([]);
    const [cartItems, setCartItems] = useState({});

    const [user, setUser] = useState(getSavedUser);
    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [login, setLogin] = useState(
        () => Boolean(localStorage.getItem("token"))
    );

    const [logout, setLogOut] = useState(true);

    // Synchronize saved user role with JWT
    useEffect(() => {
        if (!token) return;

        const role = getTokenRole(token);

        if (role) {
            setUser((previousUser) => {
                if (!previousUser) return previousUser;

                const updatedUser = {
                    ...previousUser,
                    role,
                };

                localStorage.setItem(
                    "user",
                    JSON.stringify(updatedUser)
                );

                return updatedUser;
            });
        }
    }, [token]);

    // Fetch food items from backend
    useEffect(() => {
        const fetchFoodItems = async () => {
            try {
                const foods = await getFoods();

                const updatedFoods = foods.map((food) => {
                    const localFood = localFoodList.find(
                        (item) =>
                            item.name.trim().toLowerCase() ===
                            food.name.trim().toLowerCase()
                    );

                    const fallbackFood =
                        food.name === "Butter Noodles"
                            ? localFoodList.find(
                                  (item) => item._id === "29"
                              )
                            : null;

                    return {
                        _id: String(food.id),
                        name: food.name,
                        description: food.description,
                        price: Number(food.price),
                        category: food.category_name,
                        image:
                            food.image_url ||
                            localFood?.image ||
                            fallbackFood?.image ||
                            "",
                        is_available: food.is_available !== false,
                    };
                });

                setFoodList(updatedFoods);

                // Remove unavailable items from the cart
                setCartItems((previousCart) => {
                    const updatedCart = { ...previousCart };

                    updatedFoods.forEach((food) => {
                        if (!food.is_available) {
                            delete updatedCart[food._id];
                        }
                    });

                    return updatedCart;
                });
            } catch (error) {
                console.error("Could not load food items:", error);
            }
        };

        fetchFoodItems();
    }, []);

    // Save authentication after login or registration
    const saveAuthData = (data) => {
        if (!data?.token || !data?.user) {
            console.error("Invalid authentication response");
            return false;
        }

        const role = getTokenRole(data.token);

        if (!["admin", "customer"].includes(role)) {
            console.error("Invalid user role");
            return false;
        }

        const updatedUser = {
            ...data.user,
            role,
        };

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(updatedUser));

        setToken(data.token);
        setUser(updatedUser);
        setLogin(true);

        return true;
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
        setLogin(false);
        setCartItems({});
    };

    // Add available food to cart only
    const addToCart = (itemId) => {
        const selectedFood = food_list.find(
            (food) => food._id === String(itemId)
        );

        if (!selectedFood || !selectedFood.is_available) {
            return;
        }

        setCartItems((previous) => ({
            ...previous,
            [itemId]: (previous[itemId] || 0) + 1,
        }));
    };

    // Remove food from cart
    const removeFromCart = (itemId) => {
        setCartItems((previous) => ({
            ...previous,
            [itemId]: Math.max((previous[itemId] || 0) - 1, 0),
        }));
    };

    // Calculate cart total
    const getTotalCartAmount = () => {
        return Object.entries(cartItems).reduce(
            (total, [itemId, quantity]) => {
                const item = food_list.find(
                    (food) => food._id === itemId
                );

                return total + (
                    item && item.is_available
                        ? item.price * quantity
                        : 0
                );
            },
            0
        );
    };

    const contextValue = {
        food_list,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,

        user,
        token,
        login,
        setLogin,
        saveAuthData,
        handleLogout,

        logout,
        setLogOut,
    };

    return (
        <StoreContext.Provider value={contextValue}>
            {children}
        </StoreContext.Provider>
    );
};

StoreContextProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export default StoreContextProvider;