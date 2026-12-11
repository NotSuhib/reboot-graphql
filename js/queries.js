export const USER_QUERY = `
{
user {
    id
    login
    auditRatio
    totalUp
    totalDown
    }
}`;

export const XP_QUERY = `
  query XP($userId: Int!, $eventPath: String!) {
    transaction(
      where: {
        userId: { _eq: $userId }
        type: { _eq: "xp" }
        event: { path: { _eq: $eventPath } }
      }
      order_by: { createdAt: asc }
    ) {
      amount
      createdAt
      path
      object {
        name
        type
      }
    }
  }
`;
