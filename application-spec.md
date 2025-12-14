# `@oneOf` 採用 ECミニ仕様（商品一覧＋カート追加＋割引適用）

## 1. アプリケーション概要
- 本アプリケーションは、ECサイトとしてユーザがアイテムを選択し、カートに追加し、割引を適用して購入に進める体験を提供する。
- ユーザは商品一覧からアイテムを選び、数量を指定してカートに入れられる。
- ユーザはカートに対して割引（クーポン／ギフトカード／プロモーション）を適用できる。
- 商品特定（productId / sku / barcode）および割引指定（couponCode / giftCardCode / promotionId）の入力は、曖昧さを排除するため `@oneOf` を用いて「いずれか1つのみ指定可能」とする。
- 本仕様の対象範囲は「商品一覧取得」「カート追加」「割引適用」「カート表示」とし、決済・配送・注文確定は対象外とする。

---

## 2. UI要件（最小・1画面）

### 2.1 画面構成：Cart Page
- セクションA：商品追加
- セクションB：割引適用
- セクションC：現在のカート内容表示

### 2.2 セクションA：商品追加
UIコンポーネント
- 追加方法（ラジオ）
  - productId（リスト選択）
  - sku（手入力）
  - barcode（手入力）
- 商品リスト（Queryで取得）
  - 行クリックで selectedItemId をセットし、itemBy.productId に反映
  - sku/barcode モードのときはリスト選択は無効化（または選択しても送信しない）
- sku 入力欄（sku モードのみ enabled）
- barcode 入力欄（barcode モードのみ enabled）
- 数量 quantity（数値入力、最小1、整数）
- Add ボタン

挙動要件
- 追加方法は同時に複数入力不可（UIで強制）
- モード切替時、非選択モードの入力値はクリアする
- Add 成功後、カート表示を更新する（Query cart 再取得 or mutation返却のCartで更新）

エラー表示（最低限）
- itemBy が無効（存在しないsku/barcode/productId）
- quantity が不正（<1、非整数）

### 2.3 セクションB：割引適用
UIコンポーネント
- 割引種別（ラジオ）
  - couponCode（手入力）
  - giftCardCode（手入力）
  - promotionId（手入力 or 選択。今回は手入力でOK）
- 入力欄（選択中のものだけ enabled、他は disabled & 値クリア）
- Apply ボタン

挙動要件
- 割引種別は同時に複数入力不可（UIで強制）
- Apply 成功後、カート表示を更新する

エラー表示（最低限）
- コードが無効 / promotionId が不正

### 2.4 セクションC：カート表示
- cart.items を表示（key と quantity のみ）
- cart.discounts を表示（kind と value のみ）

---

## 3. GraphQL API仕様（SDL）

### 3.1 型定義
"""
選択用の最小商品（バリアント相当でも可）
"""
type Item {
  id: ID!
  sku: String!
  barcode: String
  name: String!
}

type Cart {
  id: ID!
  items: [CartItem!]!
  discounts: [CartDiscount!]!
}

type CartItem {
  key: String!     # 表示用: "productId:<id>" | "sku:<sku>" | "barcode:<barcode>"
  quantity: Int!
}

type CartDiscount {
  kind: DiscountKind!
  value: String!   # 表示用: "couponCode:<code>" など
}

enum DiscountKind {
  COUPON
  GIFT_CARD
  PROMOTION
}

### 3.2 Inputs（@oneOf）
input AddToCartItemBy @oneOf {
  productId: ID
  sku: String
  barcode: String
}

input AddToCartInput {
  cartId: ID!
  itemBy: AddToCartItemBy!
  quantity: Int!
}

input DiscountBy @oneOf {
  couponCode: String
  giftCardCode: String
  promotionId: ID
}

input ApplyDiscountInput {
  cartId: ID!
  discountBy: DiscountBy!
}

### 3.3 Operations
type Query {
  """
  UIで選択するための商品一覧。
  動作確認のためページングなしでOK。
  filter は任意（name/sku の部分一致など）
  """
  items(filter: String): [Item!]!

  cart(cartId: ID!): Cart!
}

type Mutation {
  addToCart(input: AddToCartInput!): Cart!
  applyDiscount(input: ApplyDiscountInput!): Cart!
}

---

## 4. サーバ側バリデーション要件（最小）
- @oneOf 違反（複数指定 / 0指定）は GraphQL validation error となること
  - resolver に到達しないことが理想（実装依存）
- quantity は resolver でチェック
  - quantity >= 1 の整数でない場合はエラー（例: BAD_USER_INPUT）

---

## 5. メモリ上データモデル（フィールド定義のみ）

type Store = {
  items: ItemState[];
  carts: Record<string, CartState>;
};

type ItemState = {
  id: string;
  sku: string;
  barcode?: string;
  name: string;
};

type CartState = {
  id: string;
  items: CartItemState[];
  discounts: CartDiscountState[];
};

type CartItemState = {
  key: string;        # "productId:p1" | "sku:SKU-001" | "barcode:123"
  quantity: number;
};

type CartDiscountState = {
  kind: "COUPON" | "GIFT_CARD" | "PROMOTION";
  value: string;      # "couponCode:WINTER25" 等
};

---

## 6. 動作確認シナリオ（oneOf確認）

### 6.1 items の取得（UI表示）
query {
  items(filter: "SKU") {
    id
    sku
    barcode
    name
  }
}

### 6.2 正常系：productId で追加（oneOf成立）
mutation {
  addToCart(input:{
    cartId:"c1",
    itemBy:{ productId:"p1" },
    quantity:2
  }) {
    id
    items { key quantity }
  }
}

### 6.3 正常系：couponCode で割引適用（oneOf成立）
mutation {
  applyDiscount(input:{
    cartId:"c1",
    discountBy:{ couponCode:"WINTER25" }
  }) {
    id
    discounts { kind value }
  }
}

### 6.4 異常系：複数指定（oneOf違反）
mutation {
  addToCart(input:{
    cartId:"c1",
    itemBy:{ productId:"p1", sku:"SKU-001" },
    quantity:1
  }) { id }
}
期待：validation error

### 6.5 異常系：0指定（oneOf違反）
mutation {
  applyDiscount(input:{
    cartId:"c1",
    discountBy:{ }
  }) { id }
}
期待：validation error
