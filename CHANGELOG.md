# Changelog

All notable changes to Image Metadata Checker extension.

## [2.0.0] - 2024

### Added
- **Auto-Scan Toggle**: Enable/disable automatic scanning with persistent storage
- **Image Link Scanning**: Detects and analyzes images in `<a>` tags, not just `<img>` tags
- **Complete Metadata Display**: Shows ALL EXIF data, not just GPS coordinates
- **Desktop Notifications**: Alerts when location data is found on a page
- **Image List View**: Displays all images with location data in an organized list
- **CSV Export**: Export all findings including URLs and complete metadata
- **Background Service Worker**: Handles notifications efficiently
- **Creator Attribution**: "Created by Ruturaj Sharbidre" in footer

### Changed
- **UI Redesign**: Complete black and white minimalist theme
- **Indicators**: Black dots for location data (was red), white dots for safe (was green)
- **Popup Layout**: Expanded to 400px width with stats grid and list view
- **Metadata Parser**: Enhanced to extract all EXIF tags, not just GPS
- **Manifest Version**: Updated to 2.0.0

### Improved
- **Performance**: More efficient binary parsing
- **User Experience**: Cleaner, more professional interface
- **Data Extraction**: Comprehensive metadata capture
- **Storage**: Uses chrome.storage.local for preferences
- **Documentation**: Enhanced README and added FEATURES.md guide

### Technical
- Added `background.js` service worker
- Added `storage` and `notifications` permissions
- Enhanced ExifParser class with complete tag mapping
- Improved PNG metadata chunk parsing
- Better error handling and CORS management

## [1.0.0] - Initial Release

### Added
- Basic EXIF parsing for JPEG files
- GPS coordinate extraction (lat/lon)
- PNG metadata detection
- Visual red/green dot indicators
- Manual scan button
- Statistics display (total images, with location)
- Click-to-view metadata popup
- Chrome extension manifest v3
- Icon set (16, 32, 48, 128px)

### Features
- Auto-scan on page load
- Support for .jpg, .jpeg, .png formats
- Privacy-focused (local processing)
- Lightweight and fast
- Simple purple gradient UI

---

**Created by Ruturaj Sharbidre**
