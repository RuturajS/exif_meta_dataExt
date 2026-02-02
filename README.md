# 🔍 Image Metadata Checker - Chrome Extension v2.0

A powerful yet lightweight Chrome extension that automatically scans images on web pages and detects comprehensive metadata including GPS location data in JPG and PNG files.

## ✨ Features

- **🔄 Auto-Scan**: Automatically scans images when pages load (toggle on/off in popup)
- **🔍 Real-time Detection**: Watches for dynamically loaded images and scans them automatically
- **📊 Comprehensive Metadata**: Extracts GPS coordinates, camera settings, timestamps, and technical details
- **🔴⚪ Visual Indicators**: Black dots for images with location data, white dots for safe images
- **📝 Export Reports**: Generate detailed .txt reports with all metadata for offline analysis
- **🗺️ Google Maps Integration**: Direct links to view GPS coordinates on Google Maps
- **🎯 Interactive Details**: Click any indicator to see full metadata in a detailed popup
- **⚡ Ultra Lightweight**: Efficient parsing with minimal CPU and memory usage
- **🔒 Privacy First**: 100% local processing - no data ever leaves your browser
- **📱 Badge Counter**: Extension icon shows count of images with location data
- **📷 Camera Info**: View EXIF data including camera make/model, ISO, aperture, shutter speed
- **⏰ Timestamps**: See when photos were taken, modified, or digitized
- **📏 Technical Details**: File size, dimensions, resolution, color depth (for PNG)

## 🚀 Installation

### Quick Install (Recommended)

1. **Download the Extension**
   - Download the `image-metadata-checker.zip` file
   - Extract it to a folder on your computer

2. **Open Chrome Extensions**
   - Navigate to `chrome://extensions/`
   - Or: Menu (⋮) → Extensions → Manage Extensions

3. **Enable Developer Mode**
   - Toggle "Developer mode" in the top-right corner

4. **Load Extension**
   - Click "Load unpacked"
   - Select the extracted `image-metadata-checker` folder
   - Done! The extension icon appears in your toolbar

## 📖 How to Use

### Auto-Scan Mode (Default)
1. The extension automatically scans all images when you visit any webpage
2. Look for circular indicators in the top-right corner of images:
   - **⚫ Black Dot**: GPS location metadata found (privacy risk!)
   - **⚪ White Dot**: No location data detected (safe)
3. The extension icon badge shows the count of risky images

### Manual Controls
1. **Click Extension Icon**: View statistics and manage settings
2. **Toggle Auto-Scan**: Turn automatic scanning on/off
3. **Scan Page Now**: Manually trigger a fresh scan
4. **View Image List**: See all images with location data in the popup

### View Detailed Metadata
1. Click any black or white indicator on an image
2. A detailed popup shows:
   - **Basic Info**: File type, size, dimensions, URL
   - **GPS Data** (if present): Exact coordinates, altitude, timestamp, Google Maps link
   - **Camera Info** (JPEG only): Make, model, exposure, aperture, ISO, focal length
   - **Date & Time**: Original capture date, digitization date, modification date
   - **Technical Details**: Resolution, color depth, orientation

### Export Data
1. Open the extension popup
2. Click **"Export Data (CSV)"** button
3. A comprehensive .txt report is generated with:
   - Full scan statistics
   - Detailed metadata for every image with location data
   - Google Maps links for easy viewing
   - Camera and timestamp information
   - Formatted for easy reading and analysis

## 🛡️ Privacy & Security

- **100% Local**: All analysis happens in your browser
- **No Tracking**: We don't collect or transmit any data
- **No External Servers**: No network requests except to load images
- **Open Source**: Review the code yourself
- **Secure**: Uses Chrome's Content Security Policy

## 🔧 Technical Details

### What It Detects

**GPS Location Data:**
- Latitude and Longitude coordinates
- Altitude (if available)
- GPS timestamp and datestamp
- Cardinal directions (N/S/E/W)

**Camera Information (JPEG):**
- Camera make and model
- Software/firmware version
- Exposure time (shutter speed)
- F-number (aperture)
- ISO speed
- Focal length
- Image orientation

**Date & Time:**
- Original capture date/time
- Digitization date/time
- Last modification date/time

**Technical Properties:**
- File type and size
- Image dimensions
- Resolution (DPI)
- Bit depth (PNG)
- Color type (PNG)

### Supported Formats
- **JPEG/JPG**: Full EXIF parsing including GPS, camera settings, and timestamps
- **PNG**: Metadata chunk parsing for location info and technical properties

### Browser Compatibility
- ✅ Google Chrome (Manifest V3)
- ✅ Microsoft Edge
- ✅ Brave Browser
- ✅ Any Chromium-based browser

## 📁 File Structure

```
image-metadata-checker/
├── manifest.json          # Extension configuration (v3)
├── background.js          # Service worker for badge updates
├── popup.html             # Extension popup interface
├── popup.js               # Popup logic and export functionality
├── content.js             # Main scanning engine with EXIF parser
├── content.css            # Visual indicator styles
├── icons/                 # Extension icons (16-128px)
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
├── README.md              # This file
└── INSTALL.md             # Quick installation guide
```

## 🎯 Use Cases

- **📱 Privacy Protection**: Check your photos before sharing on social media
- **🔒 Security Auditing**: Identify websites exposing sensitive location data
- **📸 Photography Management**: Review which photos contain GPS information
- **🎓 Education**: Learn about image metadata and digital privacy
- **🔍 Forensics**: Analyze images for embedded information
- **👨‍💼 Professional Use**: Ensure corporate images don't leak location data

## 💡 Pro Tips

1. **Check Before Sharing**: Always scan images before posting online
2. **Strip Metadata**: Use photo editing tools to remove EXIF data if found
3. **Disable GPS on Camera**: Turn off location services when taking sensitive photos
4. **Export Reports**: Generate reports for compliance documentation
5. **Regular Audits**: Periodically check your photo library for location data

## ⚠️ Limitations

- Only scans images directly embedded in web pages (not background images)
- Cannot access images behind authentication/login walls
- Requires images to be publicly accessible (CORS restrictions apply)
- Does not modify or remove metadata (view-only tool)
- Some websites may block cross-origin image access

## 🐛 Troubleshooting

**No indicators showing?**
- Ensure auto-scan is enabled in the popup
- Refresh the page (F5) after installing
- Check that images are JPG or PNG format
- Some images may be blocked by CORS policy

**Extension not working?**
- Verify it's enabled at `chrome://extensions/`
- Try clicking "Scan Page Now" manually
- Check browser console (F12) for errors

**Export not working?**
- Ensure your browser allows file downloads
- Check your Downloads folder
- Try scanning the page first

**Slow scanning?**
- Large images take longer to analyze
- Many images on one page may take time
- Toggle auto-scan off for better performance on image-heavy sites

## 🔄 Version History

### Version 2.0.0 (Current)
- ✨ Auto-scan feature with toggle control
- 📊 Comprehensive metadata extraction (GPS, camera, datetime)
- 📝 Export detailed reports to .txt format
- 🎨 Redesigned UI with minimal black & white theme
- 📱 Badge counter on extension icon
- 🔍 Real-time detection of dynamically loaded images
- 🗺️ Google Maps integration for GPS coordinates
- 📷 Full EXIF parsing for camera information
- ⏰ Complete timestamp extraction
- 🖼️ Enhanced PNG metadata support

### Version 1.0.0
- Initial release
- Basic EXIF parsing
- Visual indicators
- Simple metadata popup

## 📝 License

This extension is provided as-is for personal and educational use.

## 👨‍💻 Developer

**Created by: Ruturaj Sharbidre**

## 🤝 Contributing

Found a bug or have a feature request? 
- Check the browser console for error messages
- Ensure you're using the latest version
- Review the troubleshooting section

## 📧 Support

Having issues? Please:
1. Check the troubleshooting section above
2. Review the browser console (F12) for errors
3. Ensure the extension is up to date
4. Try reinstalling the extension

---

**🔒 Your privacy matters. Scan before you share.** 

Made with ❤️ for digital privacy awareness.
