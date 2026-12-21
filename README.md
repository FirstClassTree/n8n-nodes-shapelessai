# n8n-nodes-shapelessai

Schedule social posts from an n8n workflow and check what went live. The ShapelessAI node can also run as an AI Agent tool.

## Setup

1. In [ShapelessAI Studio](https://shapelessai.com/studio), connect a social account and authorize posting. **Account → Get Many** lists only active OAuth connections. Accounts added for tracking alone won't appear.
2. On self-hosted n8n, open **Settings → Community nodes → Install**. Enter `n8n-nodes-shapelessai`, review the package and confirm installation.
3. In ShapelessAI, open [Settings → API keys](https://shapelessai.com/studio/api-keys). Create a named key with **read** for listing accounts and posts. Add **publish** for creating posts and **write** for canceling them. Copy the key when it appears.
4. In an n8n workflow, add **ShapelessAI**, create a **ShapelessAI API** credential, paste the key into **API Key** and save. Use the credential picker to reuse it across nodes. Keep the key out of your workflow text.

## Usage

### Check which accounts can publish

Connect **Manual Trigger** to **ShapelessAI → Account → Get Many** and execute once. Each eligible account produces one item. Example output from the account test fixture:

```json
{
  "connectionId": "demo",
  "platform": "mastodon",
  "handle": "@demo",
  "name": "Demo"
}
```

If the list is empty, check that the key belongs to the workspace where you authorized the account.

### Schedule one post in the next queue slot

1. Configure a posting queue for the account in ShapelessAI. In a separate workflow, connect **Manual Trigger** directly to **ShapelessAI → Post → Create**. Each input item creates a post.
2. Choose one account under **Account Name or ID**, enter “We shipped scheduled first comments today.” in **Text** and select **Next Queue Slot** under **When**.
3. Execute only when ready to schedule a real post. **At a Time** uses **Scheduled At** instead. **Now** sends the post immediately.

Sample output from the [Create Post API example](https://shapelessai.com/api/openapi.json):

```json
{
  "id": "8b2d4f6a-1c3e-4a5b-9d7f-2e4c6a8b0d12",
  "status": "scheduled",
  "scheduledAt": "2026-11-17T14:00:00.000Z",
  "publishedLocation": null,
  "error": null
}
```

To cancel before publication, use **Post → Delete** with the returned **id** as **Post ID**.

### Find recent posts

Choose **Post → Get Many**, then **Filters → Add Filter → Status → Published** to see published posts. Omit the filter to include every status. Saved version 1 nodes keep their original Status field.

**Limit** defaults to 50 and accepts 1 to 200 per input. The [API](https://shapelessai.com/docs/api) returns the newest matching posts in a single response. It has no cursor or page number, so older matches can be missing. Repeating the request fetches the same window. Each post becomes one item, including its status, published location and error when available.

MIT, by the ShapelessAI team.
