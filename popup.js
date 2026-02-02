/**
 * Image Metadata Checker - Popup Script
 * Created by: Ruturaj Sharbidre
 * Version: 2.0.0
 * 
 * Manages the extension popup interface and export functionality.
 */

let currentImages = [];

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadStats();
  await loadAutoScanState();
  setupEventListeners();
});

async function loadStats() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  chrome.tabs.sendMessage(tab.id, { action: 'getStats' }, (response) => {
    if (response) {
      updateUI(response.stats, response.images);
    }
  });
}

async function loadAutoScanState() {
  const result = await chrome.storage.local.get(['autoScanEnabled']);
  const isEnabled = result.autoScanEnabled !== undefined ? result.autoScanEnabled : true;
  
  const toggleSwitch = document.getElementById('autoScanToggle');
  if (isEnabled) {
    toggleSwitch.classList.add('active');
  }
}

function setupEventListeners() {
  // Auto-scan toggle
  document.getElementById('autoScanToggle').addEventListener('click', async function() {
    this.classList.toggle('active');
    const isEnabled = this.classList.contains('active');
    
    await chrome.storage.local.set({ autoScanEnabled: isEnabled });
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.tabs.sendMessage(tab.id, { 
      action: 'toggleAutoScan', 
      enabled: isEnabled 
    });
  });

  // Scan button
  document.getElementById('scanButton').addEventListener('click', async () => {
    const button = document.getElementById('scanButton');
    button.textContent = 'Scanning...';
    button.disabled = true;
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    chrome.tabs.sendMessage(tab.id, { action: 'scanNow' }, () => {
      setTimeout(() => {
        loadStats();
        button.textContent = 'Scan Page Now';
        button.disabled = false;
      }, 1000);
    });
  });

  // Export button
  document.getElementById('exportButton').addEventListener('click', exportData);
}

function updateUI(stats, images) {
  document.getElementById('totalImages').textContent = stats.total || 0;
  document.getElementById('locationCount').textContent = stats.withLocation || 0;
  document.getElementById('listCount').textContent = images?.length || 0;
  
  currentImages = images || [];
  
  const listContainer = document.getElementById('imageList');
  
  if (currentImages.length === 0) {
    listContainer.innerHTML = '<div class="empty-state">No images with location data found</div>';
  } else {
    listContainer.innerHTML = '';
    
    currentImages.forEach((img, index) => {
      const item = document.createElement('div');
      item.className = 'list-item';
      
      let location = 'Unknown location';
      if (img.metadata?.gps?.lat && img.metadata?.gps?.lon) {
        location = `${img.metadata.gps.lat.toFixed(4)}°, ${img.metadata.gps.lon.toFixed(4)}°`;
      }
      
      item.innerHTML = `
        <div class="list-item-url" title="${img.url}">${truncateUrl(img.url)}</div>
        <div class="list-item-meta">📍 ${location}</div>
      `;
      
      item.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          chrome.tabs.sendMessage(tabs[0].id, { 
            action: 'showImageDetails', 
            imageIndex: index 
          });
        });
      });
      
      listContainer.appendChild(item);
    });
  }
}

function truncateUrl(url, maxLength = 50) {
  if (url.length <= maxLength) return url;
  const start = url.substring(0, maxLength / 2);
  const end = url.substring(url.length - maxLength / 2);
  return `${start}...${end}`;
}

function exportData() {
  if (currentImages.length === 0) {
    alert('No images with location data to export');
    return;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
  let reportContent = `IMAGE METADATA REPORT
================================================================================
Generated: ${new Date().toLocaleString()}
Extension: Image Metadata Checker v2.0
Created by: Ruturaj Sharbidre
================================================================================

SCAN SUMMARY
Total Images Scanned: ${document.getElementById('totalImages').textContent}
Images with Location Data: ${currentImages.length}

${'='.repeat(80)}

`;

  currentImages.forEach((img, index) => {
    reportContent += `
IMAGE #${index + 1}
${'-'.repeat(80)}
URL: ${img.url}
File Type: ${img.fileType}
File Size: ${img.fileSize}
Dimensions: ${img.dimensions}
`;

    if (img.metadata?.gps) {
      reportContent += `
GPS LOCATION DATA:
`;
      if (img.metadata.gps.lat && img.metadata.gps.lon) {
        reportContent += `  Latitude: ${img.metadata.gps.lat.toFixed(6)}° ${img.metadata.gps.latRef || ''}
  Longitude: ${img.metadata.gps.lon.toFixed(6)}° ${img.metadata.gps.lonRef || ''}
  Google Maps: https://www.google.com/maps?q=${img.metadata.gps.lat},${img.metadata.gps.lon}
`;
        if (img.metadata.gps.altitude) {
          reportContent += `  Altitude: ${img.metadata.gps.altitude}
`;
        }
        if (img.metadata.gps.timestamp) {
          reportContent += `  GPS Time: ${img.metadata.gps.timestamp}
`;
        }
        if (img.metadata.gps.datestamp) {
          reportContent += `  GPS Date: ${img.metadata.gps.datestamp}
`;
        }
      } else if (img.metadata.gps.data) {
        reportContent += `  Data: ${img.metadata.gps.data}
`;
      }
    }

    if (img.metadata?.camera && Object.keys(img.metadata.camera).length > 0) {
      reportContent += `
CAMERA INFORMATION:
`;
      if (img.metadata.camera.make) reportContent += `  Make: ${img.metadata.camera.make}
`;
      if (img.metadata.camera.model) reportContent += `  Model: ${img.metadata.camera.model}
`;
      if (img.metadata.camera.software) reportContent += `  Software: ${img.metadata.camera.software}
`;
      if (img.metadata.camera.exposureTime) reportContent += `  Exposure: ${img.metadata.camera.exposureTime}
`;
      if (img.metadata.camera.fNumber) reportContent += `  Aperture: ${img.metadata.camera.fNumber}
`;
      if (img.metadata.camera.iso) reportContent += `  ISO: ${img.metadata.camera.iso}
`;
      if (img.metadata.camera.focalLength) reportContent += `  Focal Length: ${img.metadata.camera.focalLength}
`;
    }

    if (img.metadata?.datetime && Object.keys(img.metadata.datetime).length > 0) {
      reportContent += `
DATE & TIME:
`;
      if (img.metadata.datetime.original) reportContent += `  Original: ${img.metadata.datetime.original}
`;
      if (img.metadata.datetime.digitized) reportContent += `  Digitized: ${img.metadata.datetime.digitized}
`;
      if (img.metadata.datetime.modified) reportContent += `  Modified: ${img.metadata.datetime.modified}
`;
    }

    if (img.metadata?.basic && img.fileType === 'image/png') {
      reportContent += `
PNG PROPERTIES:
`;
      if (img.metadata.basic.width) reportContent += `  Width: ${img.metadata.basic.width}px
`;
      if (img.metadata.basic.height) reportContent += `  Height: ${img.metadata.basic.height}px
`;
      if (img.metadata.basic.bitDepth) reportContent += `  Bit Depth: ${img.metadata.basic.bitDepth}
`;
      if (img.metadata.basic.lastModified) reportContent += `  Last Modified: ${img.metadata.basic.lastModified}
`;
    }

    reportContent += `
${'='.repeat(80)}
`;
  });

  reportContent += `

END OF REPORT
================================================================================
Generated by: Image Metadata Checker Extension v2.0
Created by: Ruturaj Sharbidre
https://github.com/ruturaj-sharbidre (if you have a GitHub, optional)
================================================================================

Your privacy matters. Scan before you share.
`;

  // Create and download the file
  const blob = new Blob([reportContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `image-metadata-report-${timestamp}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Listen for updates from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateStats') {
    updateUI(request.stats, request.images);
  }
});
