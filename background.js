/**
 * Image Metadata Checker - Background Service Worker
 * Created by: Ruturaj Sharbidre
 * Version: 2.0.0
 * 
 * Handles extension installation, badge updates, and message routing.
 */

// Background service worker for the extension

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Image Metadata Checker installed');
  
  // Set default auto-scan preference
  chrome.storage.local.set({ autoScanEnabled: true });
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateStats') {
    // Forward stats to popup if it's open
    chrome.runtime.sendMessage(request).catch(() => {
      // Popup might not be open, that's okay
    });
  }
  
  return true;
});

// Update badge when images with location are found
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateStats' && request.stats) {
    if (request.stats.withLocation > 0) {
      chrome.action.setBadgeText({ 
        text: request.stats.withLocation.toString(),
        tabId: sender.tab?.id 
      });
      chrome.action.setBadgeBackgroundColor({ 
        color: '#000000',
        tabId: sender.tab?.id 
      });
    } else {
      chrome.action.setBadgeText({ 
        text: '',
        tabId: sender.tab?.id 
      });
    }
  }
  
  return true;
});
