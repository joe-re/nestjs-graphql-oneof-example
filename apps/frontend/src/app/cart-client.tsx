"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@urql/next";
import { graphql } from "@/generated/gql";
import type { CartQuery as CartQueryType, ItemsQuery } from "@/generated/graphql";

// GraphQL Operations
const CartQuery = graphql(`
  query Cart($cartId: ID!) {
    cart(cartId: $cartId) {
      id
      items {
        key
        quantity
      }
      discounts {
        kind
        value
      }
    }
  }
`);

const AddToCartMutation = graphql(`
  mutation AddToCart($input: AddToCartInput!) {
    addToCart(input: $input) {
      id
      items {
        key
        quantity
      }
      discounts {
        kind
        value
      }
    }
  }
`);

const ApplyDiscountMutation = graphql(`
  mutation ApplyDiscount($input: ApplyDiscountInput!) {
    applyDiscount(input: $input) {
      id
      items {
        key
        quantity
      }
      discounts {
        kind
        value
      }
    }
  }
`);

// Constants
const CART_ID = "cart-1";

// Types
type ItemByMode = "productId" | "sku" | "barcode";
type DiscountByMode = "couponCode" | "giftCardCode" | "promotionId";

type Item = ItemsQuery["items"][number];
type CartItem = CartQueryType["cart"]["items"][number];
type CartDiscount = CartQueryType["cart"]["discounts"][number];

interface CartPageClientProps {
  items: Item[];
}

// Styles
const sectionStyle: React.CSSProperties = {
  padding: "1.5rem",
  border: "1px solid #ddd",
  borderRadius: "8px",
  marginBottom: "1.5rem",
  backgroundColor: "#fafafa",
};

const sectionTitleStyle: React.CSSProperties = {
  marginTop: 0,
  marginBottom: "1rem",
  fontSize: "1.25rem",
  color: "#333",
};

const radioGroupStyle: React.CSSProperties = {
  display: "flex",
  gap: "1.5rem",
  marginBottom: "1rem",
};

const radioLabelStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  cursor: "pointer",
};

const inputStyle: React.CSSProperties = {
  padding: "0.5rem",
  border: "1px solid #ccc",
  borderRadius: "4px",
  fontSize: "1rem",
  width: "100%",
  boxSizing: "border-box",
};

const disabledInputStyle: React.CSSProperties = {
  ...inputStyle,
  backgroundColor: "#eee",
  cursor: "not-allowed",
};

const buttonStyle: React.CSSProperties = {
  padding: "0.75rem 1.5rem",
  backgroundColor: "#0070f3",
  color: "white",
  border: "none",
  borderRadius: "4px",
  fontSize: "1rem",
  cursor: "pointer",
  marginTop: "1rem",
};

const disabledButtonStyle: React.CSSProperties = {
  ...buttonStyle,
  backgroundColor: "#ccc",
  cursor: "not-allowed",
};

const itemListStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
  gap: "0.75rem",
  marginBottom: "1rem",
};

const itemCardStyle: React.CSSProperties = {
  padding: "0.75rem",
  border: "1px solid #ddd",
  borderRadius: "4px",
  cursor: "pointer",
  backgroundColor: "white",
  textAlign: "left",
  width: "100%",
  font: "inherit",
};

const selectedItemCardStyle: React.CSSProperties = {
  ...itemCardStyle,
  border: "2px solid #0070f3",
  backgroundColor: "#e6f0ff",
};

const srOnlyStyle: React.CSSProperties = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: 0,
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

const errorStyle: React.CSSProperties = {
  color: "#d32f2f",
  backgroundColor: "#ffebee",
  padding: "0.75rem",
  borderRadius: "4px",
  marginTop: "0.5rem",
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "0.5rem",
};

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "0.75rem",
  borderBottom: "2px solid #ddd",
  backgroundColor: "#f5f5f5",
};

const tdStyle: React.CSSProperties = {
  padding: "0.75rem",
  borderBottom: "1px solid #eee",
};

const emptyMessageStyle: React.CSSProperties = {
  color: "#666",
  fontStyle: "italic",
  padding: "1rem",
  textAlign: "center",
};

export function CartPageClient({ items }: CartPageClientProps) {
  // Cart query
  const [cartResult, refetchCart] = useQuery({
    query: CartQuery,
    variables: { cartId: CART_ID },
  });

  // Mutations
  const [addToCartResult, addToCart] = useMutation(AddToCartMutation);
  const [applyDiscountResult, applyDiscount] = useMutation(ApplyDiscountMutation);

  // Section A: Add Item state
  const [itemByMode, setItemByMode] = useState<ItemByMode>("productId");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [skuInput, setSkuInput] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addItemError, setAddItemError] = useState<string | null>(null);

  // Section B: Apply Discount state
  const [discountByMode, setDiscountByMode] = useState<DiscountByMode>("couponCode");
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [giftCardCodeInput, setGiftCardCodeInput] = useState("");
  const [promotionIdInput, setPromotionIdInput] = useState("");
  const [applyDiscountError, setApplyDiscountError] = useState<string | null>(null);

  // Handle item mode change
  const handleItemModeChange = (mode: ItemByMode) => {
    setItemByMode(mode);
    setSelectedProductId("");
    setSkuInput("");
    setBarcodeInput("");
    setAddItemError(null);
  };

  // Handle discount mode change
  const handleDiscountModeChange = (mode: DiscountByMode) => {
    setDiscountByMode(mode);
    setCouponCodeInput("");
    setGiftCardCodeInput("");
    setPromotionIdInput("");
    setApplyDiscountError(null);
  };

  // Handle add to cart
  const handleAddToCart = async () => {
    setAddItemError(null);

    let itemBy: { productId?: string; sku?: string; barcode?: string };

    if (itemByMode === "productId") {
      if (!selectedProductId) {
        setAddItemError("Please select a product");
        return;
      }
      itemBy = { productId: selectedProductId };
    } else if (itemByMode === "sku") {
      if (!skuInput.trim()) {
        setAddItemError("Please enter a SKU");
        return;
      }
      itemBy = { sku: skuInput.trim() };
    } else {
      if (!barcodeInput.trim()) {
        setAddItemError("Please enter a barcode");
        return;
      }
      itemBy = { barcode: barcodeInput.trim() };
    }

    try {
      const result = await addToCart({
        input: {
          cartId: CART_ID,
          itemBy,
          quantity,
        },
      });

      if (result.error) {
        setAddItemError(result.error.message);
      } else {
        // Clear inputs on success
        setSelectedProductId("");
        setSkuInput("");
        setBarcodeInput("");
        setQuantity(1);
        refetchCart();
      }
    } catch (err) {
      setAddItemError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  // Handle apply discount
  const handleApplyDiscount = async () => {
    setApplyDiscountError(null);

    let discountBy: { couponCode?: string; giftCardCode?: string; promotionId?: string };

    if (discountByMode === "couponCode") {
      if (!couponCodeInput.trim()) {
        setApplyDiscountError("Please enter a coupon code");
        return;
      }
      discountBy = { couponCode: couponCodeInput.trim() };
    } else if (discountByMode === "giftCardCode") {
      if (!giftCardCodeInput.trim()) {
        setApplyDiscountError("Please enter a gift card code");
        return;
      }
      discountBy = { giftCardCode: giftCardCodeInput.trim() };
    } else {
      if (!promotionIdInput.trim()) {
        setApplyDiscountError("Please enter a promotion ID");
        return;
      }
      discountBy = { promotionId: promotionIdInput.trim() };
    }

    try {
      const result = await applyDiscount({
        input: {
          cartId: CART_ID,
          discountBy,
        },
      });

      if (result.error) {
        setApplyDiscountError(result.error.message);
      } else {
        // Clear inputs on success
        setCouponCodeInput("");
        setGiftCardCodeInput("");
        setPromotionIdInput("");
        refetchCart();
      }
    } catch (err) {
      setApplyDiscountError(err instanceof Error ? err.message : "Unknown error");
    }
  };

  const cart = cartResult.data?.cart;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
      {/* Left Column: Add Item and Apply Discount */}
      <div>
        {/* Section A: Add Item */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Add Item to Cart</h2>

          {/* Mode Selection */}
          <div style={radioGroupStyle}>
            <label style={radioLabelStyle}>
              <input
                type="radio"
                name="itemByMode"
                checked={itemByMode === "productId"}
                onChange={() => handleItemModeChange("productId")}
              />
              Product ID
            </label>
            <label style={radioLabelStyle}>
              <input
                type="radio"
                name="itemByMode"
                checked={itemByMode === "sku"}
                onChange={() => handleItemModeChange("sku")}
              />
              SKU
            </label>
            <label style={radioLabelStyle}>
              <input
                type="radio"
                name="itemByMode"
                checked={itemByMode === "barcode"}
                onChange={() => handleItemModeChange("barcode")}
              />
              Barcode
            </label>
          </div>

          {/* Product List (productId mode) */}
          {itemByMode === "productId" && (
            <div role="radiogroup" aria-labelledby="product-selection-label">
              <p id="product-selection-label" style={{ marginBottom: "0.5rem", fontWeight: "bold" }}>Select a product:</p>
              <div style={itemListStyle}>
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selectedProductId === item.id}
                    style={selectedProductId === item.id ? selectedItemCardStyle : itemCardStyle}
                    onClick={() => setSelectedProductId(item.id)}
                  >
                    <span style={srOnlyStyle}>
                      {selectedProductId === item.id ? "Selected: " : "Select "}
                    </span>
                    <div style={{ fontWeight: "bold", marginBottom: "0.25rem" }}>{item.name}</div>
                    <div style={{ fontSize: "0.875rem", color: "#666" }}>
                      SKU: {item.sku}
                    </div>
                    {item.barcode && (
                      <div style={{ fontSize: "0.875rem", color: "#666" }}>
                        Barcode: {item.barcode}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SKU Input (sku mode) */}
          {itemByMode === "sku" && (
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                Enter SKU:
              </label>
              <input
                type="text"
                value={skuInput}
                onChange={(e) => setSkuInput(e.target.value)}
                placeholder="e.g., SKU-001"
                style={inputStyle}
              />
            </div>
          )}

          {/* Barcode Input (barcode mode) */}
          {itemByMode === "barcode" && (
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                Enter Barcode:
              </label>
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="e.g., 4901234567890"
                style={inputStyle}
              />
            </div>
          )}

          {/* Quantity Input */}
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
              Quantity:
            </label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              style={{ ...inputStyle, width: "100px" }}
            />
          </div>

          {/* Error Message */}
          {addItemError && <div style={errorStyle}>{addItemError}</div>}

          {/* Add Button */}
          <button
            onClick={handleAddToCart}
            disabled={addToCartResult.fetching}
            style={addToCartResult.fetching ? disabledButtonStyle : buttonStyle}
          >
            {addToCartResult.fetching ? "Adding..." : "Add to Cart"}
          </button>
        </section>

        {/* Section B: Apply Discount */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Apply Discount</h2>

          {/* Mode Selection */}
          <div style={radioGroupStyle}>
            <label style={radioLabelStyle}>
              <input
                type="radio"
                name="discountByMode"
                checked={discountByMode === "couponCode"}
                onChange={() => handleDiscountModeChange("couponCode")}
              />
              Coupon Code
            </label>
            <label style={radioLabelStyle}>
              <input
                type="radio"
                name="discountByMode"
                checked={discountByMode === "giftCardCode"}
                onChange={() => handleDiscountModeChange("giftCardCode")}
              />
              Gift Card Code
            </label>
            <label style={radioLabelStyle}>
              <input
                type="radio"
                name="discountByMode"
                checked={discountByMode === "promotionId"}
                onChange={() => handleDiscountModeChange("promotionId")}
              />
              Promotion ID
            </label>
          </div>

          {/* Coupon Code Input */}
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
              {discountByMode === "couponCode" && "Enter Coupon Code:"}
              {discountByMode === "giftCardCode" && "Enter Gift Card Code:"}
              {discountByMode === "promotionId" && "Enter Promotion ID:"}
            </label>
            {discountByMode === "couponCode" && (
              <input
                type="text"
                value={couponCodeInput}
                onChange={(e) => setCouponCodeInput(e.target.value)}
                placeholder="e.g., SAVE10"
                style={inputStyle}
              />
            )}
            {discountByMode === "giftCardCode" && (
              <input
                type="text"
                value={giftCardCodeInput}
                onChange={(e) => setGiftCardCodeInput(e.target.value)}
                placeholder="e.g., GC-123456"
                style={inputStyle}
              />
            )}
            {discountByMode === "promotionId" && (
              <input
                type="text"
                value={promotionIdInput}
                onChange={(e) => setPromotionIdInput(e.target.value)}
                placeholder="e.g., PROMO-001"
                style={inputStyle}
              />
            )}
          </div>

          {/* Error Message */}
          {applyDiscountError && <div style={errorStyle}>{applyDiscountError}</div>}

          {/* Apply Button */}
          <button
            onClick={handleApplyDiscount}
            disabled={applyDiscountResult.fetching}
            style={applyDiscountResult.fetching ? disabledButtonStyle : { ...buttonStyle, backgroundColor: "#4caf50" }}
          >
            {applyDiscountResult.fetching ? "Applying..." : "Apply Discount"}
          </button>
        </section>
      </div>

      {/* Right Column: Cart Display */}
      <div>
        {/* Section C: Cart Display */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Cart (ID: {CART_ID})</h2>

          {cartResult.fetching ? (
            <p>Loading cart...</p>
          ) : cartResult.error ? (
            <div style={errorStyle}>{cartResult.error.message}</div>
          ) : (
            <>
              {/* Cart Items */}
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Cart Items</h3>
                {cart?.items != null && cart.items.length > 0 ? (
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Key</th>
                        <th style={thStyle}>Quantity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.items.map((cartItem: CartItem) => (
                        <tr key={cartItem.key}>
                          <td style={tdStyle}>{cartItem.key}</td>
                          <td style={tdStyle}>{cartItem.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={emptyMessageStyle}>No items in cart</p>
                )}
              </div>

              {/* Applied Discounts */}
              <div>
                <h3 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Applied Discounts</h3>
                {cart?.discounts != null && cart.discounts.length > 0 ? (
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Kind</th>
                        <th style={thStyle}>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.discounts.map((cartDiscount: CartDiscount) => (
                        <tr key={`${cartDiscount.kind}-${cartDiscount.value}`}>
                          <td style={tdStyle}>{cartDiscount.kind}</td>
                          <td style={tdStyle}>{cartDiscount.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={emptyMessageStyle}>No discounts applied</p>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
