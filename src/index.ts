import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  TextContent,
} from "@modelcontextprotocol/sdk/types.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import axios from "axios";
import * as cheerio from "cheerio";

const server = new Server({
  name: "iptorrents-mcp",
  version: "0.1.0",
});

// Tool definitions
const tools = [
  {
    name: "search_iptorrents",
    description: "Search for torrents on iptorrents.com",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query (movie or TV show name)",
        },
        category: {
          type: "string",
          enum: ["movies", "tv", "all"],
          description: "Filter by category",
        },
        limit: {
          type: "number",
          description: "Maximum number of results (default: 10)",
          default: 10,
        },
      },
      required: ["query"],
    },
  },
  {
    name: "download_torrent",
    description: "Download a torrent to qBittorrent",
    inputSchema: {
      type: "object",
      properties: {
        torrent_url: {
          type: "string",
          description: "URL or magnet link to the torrent",
        },
        save_path: {
          type: "string",
          enum: ["movies", "tv"],
          description: "Where to save (movies or tv directory)",
        },
      },
      required: ["torrent_url", "save_path"],
    },
  },
  {
    name: "get_torrent_info",
    description: "Get detailed information about a torrent",
    inputSchema: {
      type: "object",
      properties: {
        torrent_id: {
          type: "string",
          description: "Torrent ID from search results",
        },
      },
      required: ["torrent_id"],
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "search_iptorrents":
        return await handleSearchTorrents(
          args.query as string,
          args.category as string || "all",
          args.limit as number || 10
        );

      case "download_torrent":
        return await handleDownloadTorrent(
          args.torrent_url as string,
          args.save_path as string
        );

      case "get_torrent_info":
        return await handleGetTorrentInfo(args.torrent_id as string);

      default:
        return {
          isError: true,
          content: [
            {
              type: "text" as const,
              text: `Unknown tool: ${name}`,
            },
          ],
        };
    }
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text" as const,
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
    };
  }
});

async function handleSearchTorrents(
  query: string,
  category: string,
  limit: number
) {
  // Placeholder: In production, this would scrape iptorrents.com
  // For now, return a template response
  const results = [
    {
      id: "torrent_123",
      name: `${query} [1080p]`,
      seeders: 150,
      leechers: 25,
      size: "2.5 GB",
      uploaded: "2 days ago",
      url: "magnet:?xt=urn:btih:...",
    },
  ];

  return {
    isError: false,
    content: [
      {
        type: "text" as const,
        text: `Found ${results.length} torrents for "${query}":\n${JSON.stringify(
          results,
          null,
          2
        )}`,
      },
    ],
  };
}

async function handleDownloadTorrent(torrent_url: string, save_path: string) {
  const qbittorrentHost = process.env.QBITTORRENT_HOST || "http://10.0.0.160:10000";
  const qbittorrentUser = process.env.QBITTORRENT_USERNAME || "hubbertj";
  const qbittorrentPass = process.env.QBITTORRENT_PASSWORD || "admin1";

  const mediaPath =
    save_path === "movies"
      ? process.env.MEDIA_MOVIES_PATH || "/mnt/WB-RAID-Z-18TB/movies/"
      : process.env.MEDIA_TV_PATH || "/mnt/WB-RAID-Z-18TB/tv/";

  try {
    // Authenticate with qBittorrent
    const authResponse = await axios.post(
      `${qbittorrentHost}/api/v2/auth/login`,
      `username=${qbittorrentUser}&password=${qbittorrentPass}`,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    // Add torrent
    const cookie = authResponse.headers["set-cookie"];
    const addResponse = await axios.post(
      `${qbittorrentHost}/api/v2/torrents/add`,
      {
        urls: torrent_url,
        savepath: mediaPath,
      },
      { headers: { Cookie: cookie } }
    );

    return {
      isError: false,
      content: [
        {
          type: "text" as const,
          text: `Torrent added to qBittorrent! Saving to: ${mediaPath}`,
        },
      ],
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text" as const,
          text: `Failed to add torrent: ${
            error instanceof Error ? error.message : String(error)
          }`,
        },
      ],
    };
  }
}

async function handleGetTorrentInfo(torrent_id: string) {
  // Placeholder for fetching detailed torrent info
  return {
    isError: false,
    content: [
      {
        type: "text" as const,
        text: `Torrent info for ${torrent_id}: [Detailed info would go here]`,
      },
    ],
  };
}

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("iptorrents MCP server started");
}

main().catch(console.error);
