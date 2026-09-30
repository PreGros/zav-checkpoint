import "dotenv/config";

async function main() {
  const token = process.env.BGG_API_TOKEN;

  console.log("Token exists:", !!token);
  const query = "Too many bones";

  const response = await fetch(
    `https://boardgamegeek.com/xmlapi2/thing?id=453380&stats=1&comments=1`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  console.log("Status:", response.status);
  console.log("OK:", response.ok);
  console.log(await response.text());
}

main().catch(console.error);