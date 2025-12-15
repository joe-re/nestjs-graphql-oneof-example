import { getClient } from "@/lib/urql";
import { graphql } from "@/generated/gql";
import { CartPageClient } from "./cart-client";

// GraphQL Query for fetching items (Server Component)
const ItemsQuery = graphql(`
  query Items($filter: String) {
    items(filter: $filter) {
      id
      sku
      barcode
      name
    }
  }
`);

export default async function CartPage() {
  const client = getClient();
  const result = await client.query(ItemsQuery, {});

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "1.5rem", borderBottom: "2px solid #333", paddingBottom: "0.5rem" }}>
        EC Mini Site - Cart Page
      </h1>

      {result.error ? (
        <div style={{ color: "red", padding: "1rem", backgroundColor: "#fee", borderRadius: "4px" }}>
          <p>Error loading items: {result.error.message}</p>
          <p style={{ fontSize: "0.875rem", color: "#666" }}>
            Make sure the backend is running on {process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT}
          </p>
        </div>
      ) : (
        <CartPageClient items={result.data?.items ?? []} />
      )}
    </main>
  );
}
