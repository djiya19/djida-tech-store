
import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // Add a product only if stock is available
  const addToCart = (product) => {
    const existingItem = cartItems.find(
      (item) => item._id === product._id
    );

    const currentQuantity = existingItem
      ? existingItem.quantity
      : 0;

    if (currentQuantity >= product.stock) {
      return false;
    }

    if (existingItem) {
      setCartItems((currentItems) =>
        currentItems.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems((currentItems) => [
        ...currentItems,
        { ...product, quantity: 1 },
      ]);
    }

    return true;
  };

  // Decrease quantity; remove the product if quantity reaches zero
  const decreaseQuantity = (productId) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item._id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove a product completely
  const removeFromCart = (productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item._id !== productId)
    );
  };

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decreaseQuantity,
        removeFromCart,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

