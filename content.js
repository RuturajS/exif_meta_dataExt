/**
 * Image Metadata Checker - Content Script
 * Created by: Ruturaj Sharbidre
 * Version: 2.0.0
 * 
 * This script scans images on web pages and detects location metadata
 * in EXIF data (JPEG) and PNG chunks.
 */

// Enhanced EXIF parser with full metadata extraction
class ExifParser {
  constructor(arrayBuffer) {
    this.view = new DataView(arrayBuffer);
    this.offset = 0;
  }

  parse() {
    if (this.view.getUint16(0) !== 0xFFD8) {
      return null;
    }

    let offset = 2;
    while (offset < this.view.byteLength) {
      const marker = this.view.getUint16(offset);
      const length = this.view.getUint16(offset + 2);

      if (marker === 0xFFE1) {
        const exifHeader = this.view.getUint32(offset + 4);
        if (exifHeader === 0x45786966) {
          return this.parseExifData(offset + 10);
        }
      }

      offset += 2 + length;
    }

    return null;
  }

  parseExifData(offset) {
    const byteOrder = this.view.getUint16(offset);
    const isLittleEndian = byteOrder === 0x4949;

    const ifdOffset = this.view.getUint32(offset + 4, isLittleEndian);
    
    const metadata = {
      basic: {},
      gps: {},
      camera: {},
      datetime: {}
    };

    this.parseIFD(offset + ifdOffset, isLittleEndian, offset, metadata);

    return metadata;
  }

  parseIFD(ifdOffset, isLittleEndian, tiffOffset, metadata) {
    const numEntries = this.view.getUint16(ifdOffset, isLittleEndian);

    for (let i = 0; i < numEntries; i++) {
      const entryOffset = ifdOffset + 2 + i * 12;
      const tag = this.view.getUint16(entryOffset, isLittleEndian);
      const type = this.view.getUint16(entryOffset + 2, isLittleEndian);
      const count = this.view.getUint32(entryOffset + 4, isLittleEndian);
      const valueOffset = this.view.getUint32(entryOffset + 8, isLittleEndian);

      // Basic tags
      if (tag === 0x010F) metadata.camera.make = this.readString(tiffOffset + valueOffset, count);
      if (tag === 0x0110) metadata.camera.model = this.readString(tiffOffset + valueOffset, count);
      if (tag === 0x0112) metadata.basic.orientation = this.getOrientation(this.view.getUint16(entryOffset + 8, isLittleEndian));
      if (tag === 0x011A) metadata.basic.xResolution = this.view.getUint32(tiffOffset + valueOffset, isLittleEndian) / this.view.getUint32(tiffOffset + valueOffset + 4, isLittleEndian);
      if (tag === 0x011B) metadata.basic.yResolution = this.view.getUint32(tiffOffset + valueOffset, isLittleEndian) / this.view.getUint32(tiffOffset + valueOffset + 4, isLittleEndian);
      if (tag === 0x0131) metadata.camera.software = this.readString(tiffOffset + valueOffset, count);
      if (tag === 0x0132) metadata.datetime.modified = this.readString(tiffOffset + valueOffset, count);
      
      // DateTime tags
      if (tag === 0x9003) metadata.datetime.original = this.readString(tiffOffset + valueOffset, count);
      if (tag === 0x9004) metadata.datetime.digitized = this.readString(tiffOffset + valueOffset, count);
      
      // Camera settings
      if (tag === 0x829A) {
        const num = this.view.getUint32(tiffOffset + valueOffset, isLittleEndian);
        const den = this.view.getUint32(tiffOffset + valueOffset + 4, isLittleEndian);
        metadata.camera.exposureTime = `${num}/${den}s`;
      }
      if (tag === 0x829D) {
        const num = this.view.getUint32(tiffOffset + valueOffset, isLittleEndian);
        const den = this.view.getUint32(tiffOffset + valueOffset + 4, isLittleEndian);
        metadata.camera.fNumber = `f/${(num / den).toFixed(1)}`;
      }
      if (tag === 0x8827) metadata.camera.iso = this.view.getUint16(entryOffset + 8, isLittleEndian);
      if (tag === 0x920A) {
        const num = this.view.getUint32(tiffOffset + valueOffset, isLittleEndian);
        const den = this.view.getUint32(tiffOffset + valueOffset + 4, isLittleEndian);
        metadata.camera.focalLength = `${(num / den).toFixed(1)}mm`;
      }

      // GPS IFD pointer
      if (tag === 0x8825) {
        const gpsIfdOffset = valueOffset;
        this.parseGPSIFD(tiffOffset + gpsIfdOffset, isLittleEndian, tiffOffset, metadata.gps);
      }
    }

    return metadata;
  }

  parseGPSIFD(offset, isLittleEndian, tiffOffset, gpsData) {
    const numEntries = this.view.getUint16(offset, isLittleEndian);

    for (let i = 0; i < numEntries; i++) {
      const entryOffset = offset + 2 + i * 12;
      const tag = this.view.getUint16(entryOffset, isLittleEndian);
      const valueOffset = this.view.getUint32(entryOffset + 8, isLittleEndian);

      if (tag === 0x0001) gpsData.latRef = String.fromCharCode(this.view.getUint8(entryOffset + 8));
      if (tag === 0x0002) gpsData.lat = this.parseGPSCoordinate(tiffOffset + valueOffset, isLittleEndian);
      if (tag === 0x0003) gpsData.lonRef = String.fromCharCode(this.view.getUint8(entryOffset + 8));
      if (tag === 0x0004) gpsData.lon = this.parseGPSCoordinate(tiffOffset + valueOffset, isLittleEndian);
      if (tag === 0x0005) gpsData.altRef = this.view.getUint8(entryOffset + 8);
      if (tag === 0x0006) {
        const num = this.view.getUint32(tiffOffset + valueOffset, isLittleEndian);
        const den = this.view.getUint32(tiffOffset + valueOffset + 4, isLittleEndian);
        gpsData.altitude = `${(num / den).toFixed(2)}m`;
      }
      if (tag === 0x0007) gpsData.timestamp = this.readString(tiffOffset + valueOffset, 11);
      if (tag === 0x001D) gpsData.datestamp = this.readString(tiffOffset + valueOffset, 11);
    }

    return gpsData;
  }

  parseGPSCoordinate(offset, isLittleEndian) {
    const degrees = this.view.getUint32(offset, isLittleEndian) / this.view.getUint32(offset + 4, isLittleEndian);
    const minutes = this.view.getUint32(offset + 8, isLittleEndian) / this.view.getUint32(offset + 12, isLittleEndian);
    const seconds = this.view.getUint32(offset + 16, isLittleEndian) / this.view.getUint32(offset + 20, isLittleEndian);
    return degrees + minutes / 60 + seconds / 3600;
  }

  readString(offset, maxLength) {
    let str = '';
    for (let i = 0; i < maxLength; i++) {
      const char = this.view.getUint8(offset + i);
      if (char === 0) break;
      str += String.fromCharCode(char);
    }
    return str;
  }

  getOrientation(value) {
    const orientations = {
      1: 'Normal',
      3: 'Rotate 180°',
      6: 'Rotate 90° CW',
      8: 'Rotate 270° CW'
    };
    return orientations[value] || 'Unknown';
  }
}

// PNG metadata parser
function parsePNGMetadata(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  
  if (view.getUint32(0) !== 0x89504E47) {
    return null;
  }

  let offset = 8;
  const metadata = {
    basic: {},
    text: {},
    gps: {}
  };

  while (offset < view.byteLength) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(
      view.getUint8(offset + 4),
      view.getUint8(offset + 5),
      view.getUint8(offset + 6),
      view.getUint8(offset + 7)
    );

    if (type === 'IHDR') {
      metadata.basic.width = view.getUint32(offset + 8);
      metadata.basic.height = view.getUint32(offset + 12);
      metadata.basic.bitDepth = view.getUint8(offset + 16);
      metadata.basic.colorType = view.getUint8(offset + 17);
    }

    if (type === 'tEXt' || type === 'iTXt') {
      const chunkData = new Uint8Array(arrayBuffer, offset + 8, length);
      const text = new TextDecoder().decode(chunkData);
      
      const nullIndex = text.indexOf('\0');
      if (nullIndex !== -1) {
        const key = text.substring(0, nullIndex);
        const value = text.substring(nullIndex + 1);
        metadata.text[key] = value;
        
        if (text.toLowerCase().includes('gps') || text.toLowerCase().includes('latitude') || text.toLowerCase().includes('longitude')) {
          metadata.gps.hasLocation = true;
          metadata.gps.data = text;
        }
      }
    }

    if (type === 'pHYs') {
      metadata.basic.pixelsPerUnitX = view.getUint32(offset + 8);
      metadata.basic.pixelsPerUnitY = view.getUint32(offset + 12);
    }

    if (type === 'tIME') {
      const year = view.getUint16(offset + 8);
      const month = view.getUint8(offset + 10);
      const day = view.getUint8(offset + 11);
      const hour = view.getUint8(offset + 12);
      const minute = view.getUint8(offset + 13);
      const second = view.getUint8(offset + 14);
      metadata.basic.lastModified = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
    }

    offset += 12 + length;
  }

  return metadata;
}

// Image data storage
let imageDataStore = [];
let stats = { total: 0, withLocation: 0 };
let autoScanEnabled = true;

// Load auto-scan preference
chrome.storage.local.get(['autoScanEnabled'], (result) => {
  autoScanEnabled = result.autoScanEnabled !== undefined ? result.autoScanEnabled : true;
});

async function analyzeImage(img) {
  try {
    const response = await fetch(img.src);
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();

    let hasLocation = false;
    let metadata = null;
    let fileType = blob.type;
    let fileSize = blob.size;

    if (blob.type === 'image/jpeg' || blob.type === 'image/jpg') {
      const parser = new ExifParser(arrayBuffer);
      const exifData = parser.parse();
      
      if (exifData && exifData.gps && (exifData.gps.lat || exifData.gps.lon)) {
        hasLocation = true;
        metadata = exifData;
      } else if (exifData) {
        metadata = exifData;
      }
    } else if (blob.type === 'image/png') {
      const pngData = parsePNGMetadata(arrayBuffer);
      if (pngData && pngData.gps && pngData.gps.hasLocation) {
        hasLocation = true;
        metadata = pngData;
      } else if (pngData) {
        metadata = pngData;
      }
    }

    return { 
      hasLocation, 
      metadata, 
      fileType,
      fileSize: (fileSize / 1024).toFixed(2) + ' KB',
      url: img.src,
      dimensions: `${img.naturalWidth || img.width} x ${img.naturalHeight || img.height}`
    };
  } catch (error) {
    console.error('Error analyzing image:', error);
    return { hasLocation: false, metadata: null, error: error.message };
  }
}

function addIndicator(img, hasLocation, imageData) {
  const existingIndicator = img.parentElement?.querySelector('.metadata-indicator');
  if (existingIndicator) {
    existingIndicator.remove();
  }

  if (!img.parentElement?.classList.contains('metadata-wrapper')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'metadata-wrapper';
    wrapper.style.position = 'relative';
    wrapper.style.display = 'inline-block';
    
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);
  }

  const indicator = document.createElement('div');
  indicator.className = 'metadata-indicator';
  indicator.style.cssText = `
    position: absolute;
    top: 8px;
    right: 8px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: ${hasLocation ? '#000000' : '#ffffff'};
    border: 2px solid ${hasLocation ? '#ffffff' : '#000000'};
    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    cursor: pointer;
    z-index: 10000;
    transition: transform 0.2s;
  `;

  indicator.addEventListener('mouseenter', () => {
    indicator.style.transform = 'scale(1.3)';
  });

  indicator.addEventListener('mouseleave', () => {
    indicator.style.transform = 'scale(1)';
  });

  indicator.addEventListener('click', (e) => {
    e.stopPropagation();
    showMetadataPopup(imageData);
  });

  img.parentElement.appendChild(indicator);
}

function showMetadataPopup(imageData) {
  const existingPopup = document.querySelector('.metadata-popup');
  if (existingPopup) {
    existingPopup.remove();
  }

  const popup = document.createElement('div');
  popup.className = 'metadata-popup';
  popup.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    padding: 24px;
    border-radius: 8px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    z-index: 100000;
    max-width: 500px;
    max-height: 80vh;
    overflow-y: auto;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    border: 2px solid #000;
  `;

  let content = `
    <h3 style="margin: 0 0 16px 0; font-size: 18px; color: #000; border-bottom: 2px solid #000; padding-bottom: 8px;">
      Image Metadata Details
    </h3>
  `;

  // Basic Info
  content += `
    <div style="margin-bottom: 16px;">
      <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #000;">📄 Basic Information</h4>
      <div style="font-size: 12px; color: #333; line-height: 1.6;">
        <p><strong>File Type:</strong> ${imageData.fileType}</p>
        <p><strong>File Size:</strong> ${imageData.fileSize}</p>
        <p><strong>Dimensions:</strong> ${imageData.dimensions}</p>
        <p style="word-break: break-all;"><strong>URL:</strong> ${imageData.url}</p>
      </div>
    </div>
  `;

  // GPS Data
  if (imageData.hasLocation && imageData.metadata?.gps) {
    const gps = imageData.metadata.gps;
    content += `
      <div style="margin-bottom: 16px; background: #ffe5e5; padding: 12px; border-radius: 4px; border: 1px solid #ff0000;">
        <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #ff0000;">⚠️ GPS Location Data Found</h4>
        <div style="font-size: 12px; color: #333; line-height: 1.6;">
    `;
    
    if (gps.lat && gps.lon) {
      content += `
        <p><strong>Latitude:</strong> ${gps.lat.toFixed(6)}° ${gps.latRef || ''}</p>
        <p><strong>Longitude:</strong> ${gps.lon.toFixed(6)}° ${gps.lonRef || ''}</p>
      `;
      
      if (gps.altitude) {
        content += `<p><strong>Altitude:</strong> ${gps.altitude}</p>`;
      }
      
      if (gps.timestamp) {
        content += `<p><strong>GPS Time:</strong> ${gps.timestamp}</p>`;
      }
      
      if (gps.datestamp) {
        content += `<p><strong>GPS Date:</strong> ${gps.datestamp}</p>`;
      }
      
      content += `
        <p style="margin-top: 8px;">
          <a href="https://www.google.com/maps?q=${gps.lat},${gps.lon}" target="_blank" 
             style="color: #000; text-decoration: underline;">
            View on Google Maps
          </a>
        </p>
      `;
    } else if (gps.data) {
      content += `<p>${gps.data}</p>`;
    }
    
    content += `</div></div>`;
  } else {
    content += `
      <div style="margin-bottom: 16px; background: #e5ffe5; padding: 12px; border-radius: 4px; border: 1px solid #00aa00;">
        <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 4px; color: #00aa00;">✓ No GPS Location Data</h4>
        <p style="font-size: 12px; color: #333;">This image does not contain GPS coordinates.</p>
      </div>
    `;
  }

  // Camera Info (JPEG only)
  if (imageData.metadata?.camera && Object.keys(imageData.metadata.camera).length > 0) {
    const cam = imageData.metadata.camera;
    content += `
      <div style="margin-bottom: 16px;">
        <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #000;">📷 Camera Information</h4>
        <div style="font-size: 12px; color: #333; line-height: 1.6;">
    `;
    
    if (cam.make) content += `<p><strong>Make:</strong> ${cam.make}</p>`;
    if (cam.model) content += `<p><strong>Model:</strong> ${cam.model}</p>`;
    if (cam.software) content += `<p><strong>Software:</strong> ${cam.software}</p>`;
    if (cam.exposureTime) content += `<p><strong>Exposure:</strong> ${cam.exposureTime}</p>`;
    if (cam.fNumber) content += `<p><strong>Aperture:</strong> ${cam.fNumber}</p>`;
    if (cam.iso) content += `<p><strong>ISO:</strong> ${cam.iso}</p>`;
    if (cam.focalLength) content += `<p><strong>Focal Length:</strong> ${cam.focalLength}</p>`;
    
    content += `</div></div>`;
  }

  // DateTime Info
  if (imageData.metadata?.datetime && Object.keys(imageData.metadata.datetime).length > 0) {
    const dt = imageData.metadata.datetime;
    content += `
      <div style="margin-bottom: 16px;">
        <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #000;">🕒 Date & Time</h4>
        <div style="font-size: 12px; color: #333; line-height: 1.6;">
    `;
    
    if (dt.original) content += `<p><strong>Original:</strong> ${dt.original}</p>`;
    if (dt.digitized) content += `<p><strong>Digitized:</strong> ${dt.digitized}</p>`;
    if (dt.modified) content += `<p><strong>Modified:</strong> ${dt.modified}</p>`;
    
    content += `</div></div>`;
  }

  // PNG specific metadata
  if (imageData.metadata?.basic && imageData.fileType === 'image/png') {
    const basic = imageData.metadata.basic;
    content += `
      <div style="margin-bottom: 16px;">
        <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #000;">🖼️ PNG Properties</h4>
        <div style="font-size: 12px; color: #333; line-height: 1.6;">
    `;
    
    if (basic.width) content += `<p><strong>Width:</strong> ${basic.width}px</p>`;
    if (basic.height) content += `<p><strong>Height:</strong> ${basic.height}px</p>`;
    if (basic.bitDepth) content += `<p><strong>Bit Depth:</strong> ${basic.bitDepth}</p>`;
    if (basic.lastModified) content += `<p><strong>Last Modified:</strong> ${basic.lastModified}</p>`;
    
    content += `</div></div>`;
  }

  content += `
    <button id="closePopup" style="
      width: 100%;
      padding: 12px;
      background: #000;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
    ">Close</button>
  `;

  popup.innerHTML = content;
  document.body.appendChild(popup);

  document.getElementById('closePopup').addEventListener('click', () => {
    popup.remove();
  });

  setTimeout(() => {
    document.addEventListener('click', function closePopup(e) {
      if (!popup.contains(e.target)) {
        popup.remove();
        document.removeEventListener('click', closePopup);
      }
    });
  }, 100);
}

async function scanAllImages() {
  if (!autoScanEnabled) return;
  
  const images = document.querySelectorAll('img');
  stats = { total: 0, withLocation: 0 };
  imageDataStore = [];

  for (const img of images) {
    if (img.src && (img.src.endsWith('.jpg') || img.src.endsWith('.jpeg') || 
        img.src.endsWith('.png') || img.src.includes('jpg') || img.src.includes('png'))) {
      stats.total++;
      
      const imageData = await analyzeImage(img);
      
      if (imageData.hasLocation) {
        stats.withLocation++;
        imageDataStore.push(imageData);
      }
      
      addIndicator(img, imageData.hasLocation, imageData);
    }
  }

  chrome.runtime.sendMessage({ 
    action: 'updateStats', 
    stats: stats,
    images: imageDataStore 
  });
}

// Message listeners
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStats') {
    sendResponse({ stats, images: imageDataStore });
  } else if (request.action === 'scanNow') {
    scanAllImages();
    sendResponse({ success: true });
  } else if (request.action === 'toggleAutoScan') {
    autoScanEnabled = request.enabled;
    chrome.storage.local.set({ autoScanEnabled });
    if (autoScanEnabled) {
      scanAllImages();
    }
    sendResponse({ success: true });
  } else if (request.action === 'getImageData') {
    sendResponse({ images: imageDataStore });
  }
  return true;
});

// Auto-scan on page load
if (document.readyState === 'complete') {
  setTimeout(scanAllImages, 500);
} else {
  window.addEventListener('load', () => {
    setTimeout(scanAllImages, 500);
  });
}

// Watch for dynamically added images
const observer = new MutationObserver((mutations) => {
  if (autoScanEnabled) {
    let hasNewImages = false;
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.tagName === 'IMG' || (node.querySelectorAll && node.querySelectorAll('img').length > 0)) {
          hasNewImages = true;
        }
      });
    });
    
    if (hasNewImages) {
      setTimeout(scanAllImages, 1000);
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});
