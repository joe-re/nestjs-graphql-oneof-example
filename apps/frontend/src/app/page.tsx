import { getClient } from "@/lib/urql";
import { graphql } from "@/generated/gql";

const PingQueryDocument = graphql(`
  query Ping {
    ping
  }
`);

export default async function Home() {
  const client = getClient();
  const result = await client.query(PingQueryDocument, {});

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ marginBottom: "1rem" }}>GraphQL OneOf Example</h1>

      <section style={{
        padding: "1rem",
        border: "1px solid #ccc",
        borderRadius: "8px",
        backgroundColor: "#f9f9f9"
      }}>
        <h2 style={{ marginBottom: "0.5rem" }}>Ping Query Result</h2>

        {result.error ? (
          <div style={{ color: "red" }}>
            <p>Error: {result.error.message}</p>
            <p style={{ fontSize: "0.875rem", color: "#666" }}>
              Make sure the backend is running on {process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT}
            </p>
          </div>
        ) : (
          <div>
            <p style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#e6ffe6",
              borderRadius: "4px",
              display: "inline-block"
            }}>
              Response: <strong>{result.data?.ping ?? "No response"}</strong>
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
