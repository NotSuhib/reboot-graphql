import { GRAPHQL_URL } from "./config.js";
import { getToken, logout } from "./auth.js";

// send one graphql query return the data or thorw error
export async function gql(query, variables = {}) {
  const token = getToken();
  if (!token) throw new Error("session expierd, please sign in again");

  let res;
  try {
    res = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new Error("Network error, check your connnection and try again");
  }

  // catch real http failuer such 500 or 404 codes
  if (!res.ok) {
    throw new Error(`Request faild - http ${res.status}`);
  }

  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error("Unexpected response from the server, try again later");
  }

  // optional changing meaning that they do not crach when the field is missing
  if (body.errors?.length) {
    const err = body.errors[0];
    // hasura return bad or expired token as graphql error with status 200
    if (err.extensions?.code === "invalid-jwt") {
      logout();
      throw new Error("session expired. please try again later");
    }
    throw new Error(err.message);
  }
  return body.data;
}
