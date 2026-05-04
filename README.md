# iptorrents MCP Server

MCP (Model Context Protocol) server for searching and downloading torrents via iptorrents.com and integrating with qBittorrent.

## Features

- Search torrents on iptorrents.com
- Download torrents to qBittorrent
- Get detailed torrent information
- Auto-organize media into Jellyfin-compatible directories

## Usage

```bash
npm install
npm run build
npm start
```

## Environment Variables

- `QBITTORRENT_HOST`: qBittorrent API URL (default: http://10.0.0.160:10000)
- `QBITTORRENT_USERNAME`: qBittorrent username
- `QBITTORRENT_PASSWORD`: qBittorrent password
- `MEDIA_MOVIES_PATH`: Path for movies (default: /mnt/WB-RAID-Z-18TB/movies/)
- `MEDIA_TV_PATH`: Path for TV shows (default: /mnt/WB-RAID-Z-18TB/tv/)

## Tools

### search_iptorrents
Search for torrents by query and category

### download_torrent
Add a torrent to qBittorrent with automatic path organization

### get_torrent_info
Get detailed information about a specific torrent
