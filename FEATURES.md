# Image Metadata Checker v2.0 - Feature Guide

## 🆕 What's New in Version 2.0

### 1. Auto-Scan Toggle
- **Location**: Extension popup (top section)
- **Function**: Enable/disable automatic page scanning
- **Default**: ON (enabled)
- **Saves**: Your preference across browser sessions

### 2. Image Link Detection
- **What it does**: Scans `<a>` tags that link to images (not just `<img>` tags)
- **Why it matters**: Catches image links before you click them
- **Formats**: Detects .jpg, .jpeg, and .png URLs

### 3. Complete Metadata Display
The extension now shows ALL EXIF data including:
- **GPS Data**: Latitude, Longitude, Altitude
- **Camera Info**: Make, Model, Lens
- **Photo Settings**: ISO, Exposure, F-Number, Focal Length
- **Dates**: Original, Digitized, Modified
- **Image Properties**: Resolution, Orientation, Dimensions
- **Software**: Editing software used
- **Copyright**: Artist and copyright information
- **And more**: Any other EXIF tags present

### 4. Desktop Notifications
- **Trigger**: When location data is found
- **Message**: Shows count of images with location data
- **Frequency**: Once per page scan
- **Requirement**: Browser notification permissions

### 5. Image List View
- **Location**: Extension popup (middle section)
- **Shows**: All images containing location metadata
- **Display**: Image URL + GPS coordinates preview
- **Interaction**: Click any item to see full metadata

### 6. CSV Export
- **Button**: "Export Data (CSV)" in popup
- **Includes**:
  - Image URL
  - Latitude
  - Longitude
  - Lat/Lon References (N/S/E/W)
  - Complete metadata JSON
- **Filename**: `image-metadata-[timestamp].csv`
- **Use Cases**: Research, auditing, documentation

### 7. Black & White UI Theme
- **Design**: Minimalist black and white interface
- **Indicators**: 
  - Black dot = Has location data
  - White dot = No location data
- **Contrast**: High contrast for accessibility
- **Clean**: No distracting colors

## 🎯 How to Use Each Feature

### Using Auto-Scan
```
1. Click extension icon
2. Toggle "Auto-Scan" switch
3. ON = Pages scan automatically on load
4. OFF = Use manual "Scan Page Now" button
```

### Viewing Complete Metadata
```
1. Click any dot (black or white) on an image
2. Popup shows all available metadata
3. Scroll through complete EXIF data
4. Click "Close" or click outside to dismiss
```

### Exporting Data
```
1. Open extension popup
2. Check the list of images with location data
3. Click "Export Data (CSV)"
4. File downloads automatically
5. Open in Excel, Google Sheets, or any CSV viewer
```

### Managing Notifications
```
Enable:
- Chrome Settings → Privacy and Security → Site Settings
- Find extension in list
- Allow notifications

Disable:
- Same path, set to "Block"
```

## 💡 Tips & Best Practices

1. **Privacy Check**: Always scan pages before sharing images from them
2. **Bulk Research**: Use CSV export for analyzing multiple sites
3. **Performance**: Disable auto-scan on image-heavy sites, scan manually
4. **Thoroughness**: The extension checks both visible images AND image links
5. **Documentation**: Use CSV exports for security audits or research

## 🔧 Technical Details

### Metadata Extracted
- **JPEG**: Full EXIF IFD, EXIF Sub-IFD, GPS IFD
- **PNG**: tEXt, iTXt, zTXt chunks with GPS keywords

### Detection Method
- Parses binary image data
- Reads EXIF headers and tags
- Extracts GPS coordinates from rational values
- Converts GPS degrees/minutes/seconds to decimal

### Performance
- Asynchronous scanning (doesn't block page)
- Efficient binary parsing
- Minimal memory footprint
- No external API calls

## 🆘 Common Questions

**Q: Does it work on all images?**
A: Only JPG and PNG with embedded metadata. Not on WEBP, GIF, or stripped images.

**Q: Why don't I see indicators?**
A: Some images may have CORS restrictions. Check console (F12) for errors.

**Q: Does it send data anywhere?**
A: No. All processing is 100% local in your browser.

**Q: Can I scan image links before clicking?**
A: Yes! v2.0 automatically scans `<a href="image.jpg">` links.

**Q: How do I turn off notifications?**
A: Chrome Settings → Privacy → Notifications → Block for this extension.

## 📊 CSV Export Format

```csv
Image URL,Latitude,Longitude,Lat Reference,Lon Reference,All Metadata
"https://example.com/photo.jpg",37.123456,-122.456789,N,W,"{\"Make\":\"Canon\",\"Model\":\"EOS 5D\"...}"
```

Each row represents one image with location data. The "All Metadata" column contains the complete JSON object of all EXIF tags.

---

**Created by Ruturaj Sharbidre**
